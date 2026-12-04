"""GET /api/v1/disponibilidad/proximas/: las primeras horas libres para el hero."""

import secrets

import pytest
import time_machine

from apps.citas.models import Cita, Paciente
from apps.clinica.models import Bloqueo
from apps.comun.pruebas import cliente_de
from conftest import crear_dentista, h

from .test_disponibilidad_api import con_horario

URL = "/api/v1/disponibilidad/proximas/"


@pytest.fixture
def domingo():
    # Domingo 1 de marzo de 2026, 7:00 en Costa Rica.
    with time_machine.travel(h(7, 0, dia=1), tick=False):
        yield


def pedir(servicio_id, **extra):
    return cliente_de().get(URL, {"servicio": servicio_id, **extra})


def inicios(r):
    return [x["inicio"] for x in r.json()["horas"]]


def test_devuelve_las_primeras_n_en_orden(dentista, servicio, domingo):
    con_horario(dentista, servicio)  # lunes 8–12 y 13–17
    r = pedir(servicio.id, cantidad=3)
    assert r.status_code == 200
    assert inicios(r) == [h(8).isoformat(), h(8, 15).isoformat(), h(8, 30).isoformat()]
    assert r.json()["horas"][0] == {
        "inicio": h(8).isoformat(),
        "fin": h(9).isoformat(),
        "dentistas": [dentista.id],
    }


def test_cantidad_por_defecto_es_4(dentista, servicio, domingo):
    con_horario(dentista, servicio)
    assert len(inicios(pedir(servicio.id))) == 4


def test_salta_dias_sin_horario(dentista, servicio, domingo):
    con_horario(dentista, servicio, dia=2)  # solo miércoles
    assert inicios(pedir(servicio.id))[0] == h(8, dia=4).isoformat()


def test_salta_a_la_semana_siguiente(dentista, servicio, domingo):
    con_horario(dentista, servicio)
    Bloqueo.objects.create(dentista=dentista, inicio=h(8), fin=h(17))
    assert inicios(pedir(servicio.id))[0] == h(8, dia=9).isoformat()


def test_corta_a_14_dias(dentista, servicio, domingo):
    con_horario(dentista, servicio)
    # Lunes 2 y 9 llenos: el siguiente lunes (16) ya queda fuera de los 14 días.
    for dia in (2, 9):
        Bloqueo.objects.create(dentista=dentista, inicio=h(8, dia=dia), fin=h(17, dia=dia))
    assert pedir(servicio.id).json()["horas"] == []


def test_el_dia_14_entra(dentista, servicio, domingo):
    # Hoy es el domingo 1: los 14 días van del 1 al 14. El sábado 14 (hoy + 13) entra.
    con_horario(dentista, servicio, dia=5)
    Bloqueo.objects.create(dentista=dentista, inicio=h(8, dia=7), fin=h(17, dia=7))
    assert inicios(pedir(servicio.id))[0] == h(8, dia=14).isoformat()


def test_el_dia_15_no_entra(dentista, servicio, domingo):
    # Solo domingos: el 1 (hoy) y el 8 llenos; el domingo 15 (hoy + 14) ya no entra.
    con_horario(dentista, servicio, dia=6)
    for dia in (1, 8):
        Bloqueo.objects.create(dentista=dentista, inicio=h(8, dia=dia), fin=h(17, dia=dia))
    assert pedir(servicio.id).json()["horas"] == []


def test_pocas_consultas_aunque_haya_muchos_dentistas(
    servicio, domingo, django_assert_max_num_queries
):
    for n in range(5):
        con_horario(crear_dentista(f"d{n}@x.test"), servicio)
    # Servicio + 4 por tramo de 7 días (≤ 9 en el peor caso), sin importar cuántos dentistas.
    with django_assert_max_num_queries(10):
        assert pedir(servicio.id, cantidad=8).status_code == 200


def test_respeta_anticipacion_minima(dentista, servicio):
    con_horario(dentista, servicio)
    with time_machine.travel(h(9), tick=False):
        assert inicios(pedir(servicio.id))[0] == h(11).isoformat()


def test_excluye_citas_y_bloqueos(dentista, servicio, domingo):
    con_horario(dentista, servicio)
    p = Paciente.objects.create(nombre="A", apellidos="B", email="a@b.test", telefono="88888888")
    Cita.objects.create(
        paciente=p,
        dentista=dentista,
        servicio=servicio,
        inicio=h(8),
        fin=h(9),
        precio_colones=1,
        token_gestion_hash=secrets.token_hex(32),
    )
    Bloqueo.objects.create(dentista=dentista, inicio=h(9), fin=h(10))
    assert inicios(pedir(servicio.id))[0] == h(10).isoformat()


def test_servicio_inactivo_404(dentista, servicio, domingo):
    con_horario(dentista, servicio)
    servicio.activo = False
    servicio.save()
    assert pedir(servicio.id).status_code == 404


def test_servicio_inexistente_404(db, domingo):
    assert pedir(999999).status_code == 404


@pytest.mark.parametrize("cantidad", ["0", "9", "abc"])
def test_cantidad_invalida_400(dentista, servicio, domingo, cantidad):
    con_horario(dentista, servicio)
    r = pedir(servicio.id, cantidad=cantidad)
    assert r.status_code == 400
    assert "cantidad" in r.json()["campos"]


def test_dentista_inexistente_lista_vacia(dentista, servicio, domingo):
    con_horario(dentista, servicio)
    r = pedir(servicio.id, dentista=99999)
    assert r.status_code == 200
    assert r.json()["horas"] == []
