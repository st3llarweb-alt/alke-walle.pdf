// 6. Lógica de Transferencias y Agenda (sendmoney.html)
    if ($('#transferForm').length > 0) {
        $('#saldo-disponible-label').text(formateador.format(saldoActual));

        // Inicializar Agenda en LocalStorage
        if (!localStorage.getItem('alke_agenda')) {
            localStorage.setItem('alke_agenda', JSON.stringify([
                { nombre: "Juan Pérez", banco: "Banco Estado" },
                { nombre: "María López", banco: "Banco Santander" }
            ]));
        }

        // Lógica de Autocompletado (Búsqueda en tiempo real)
        $('#buscadorContacto').on('keyup', function() {
            const valor = $(this).val().toLowerCase();
            const agenda = JSON.parse(localStorage.getItem('alke_agenda'));
            const $lista = $('#listaContactos');
            $lista.empty().hide();

            if (valor.length > 0) {
                const filtrados = agenda.filter(contacto => contacto.nombre.toLowerCase().includes(valor));
                if (filtrados.length > 0) {
                    filtrados.forEach(c => {
                        $lista.append(`<div class="contact-item" data-nombre="${c.nombre}"><i class="bi bi-person me-2"></i>${c.nombre} <small class="text-muted">(${c.banco})</small></div>`);
                    });
                    $lista.show();
                } else {
                    $lista.append(`<div class="p-2 text-muted small text-center">No se encontraron contactos</div>`);
                    $lista.show();
                }
            }
        });

        // Seleccionar contacto de la lista de autocompletado
        $(document).on('click', '.contact-item', function() {
            const nombreSeleccionado = $(this).data('nombre');
            $('#buscadorContacto').val(nombreSeleccionado);
            $('#listaContactos').hide();
        });

        // Ocultar lista al hacer clic fuera
        $(document).click(function(e) {
            if (!$(e.target).closest('#buscadorContacto, #listaContactos').length) {
                $('#listaContactos').hide();
            }
        });

        // Agregar Nuevo Contacto (Modal)
        $('#nuevoContactoForm').on('submit', function(e) {
            e.preventDefault();
            const nuevoNombre = $('#nuevoNombre').val();
            const nuevoBanco = $('#nuevoBanco').val();
            const agenda = JSON.parse(localStorage.getItem('alke_agenda'));
            
            agenda.push({ nombre: nuevoNombre, banco: nuevoBanco });
            localStorage.setItem('alke_agenda', JSON.stringify(agenda));
            
            // Cerrar modal y auto-completar el input
            $('#modalContacto').modal('hide');
            $('#nuevoContactoForm')[0].reset();
            $('#buscadorContacto').val(nuevoNombre);
            
            // Mostrar mensaje temporal (Bonus visual)
            $('#transfer-alert').html(`<div class="alert alert-success border-0 rounded-4 small py-2"><i class="bi bi-person-check me-2"></i>Contacto agregado a la agenda.</div>`);
            setTimeout(() => $('#transfer-alert').empty(), 3000);
        });

        // Limpiar inputs al cambiar de pestaña
        $('button[data-bs-toggle="pill"]').on('shown.bs.tab', function () {
            $('#buscadorContacto, #destinatarioPropio').val('');
            $('#listaContactos').hide();
        });

        // Enviar Formulario (Procesar Transferencia)
        $('#transferForm').on('submit', function(e) {
            e.preventDefault();
            const amount = parseInt($('#transferAmount').val());
            const esTercero = $('#terceros').hasClass('active');
            const destinatario = esTercero ? $('#buscadorContacto').val() : $('#destinatarioPropio').val();
            const $alerta = $('#transfer-alert');

            if (!destinatario) {
                $alerta.html(`<div class="alert alert-warning border-0 rounded-4 small">Debes buscar un contacto o seleccionar una cuenta.</div>`);
                return;
            }
            if (isNaN(amount) || amount <= 0) {
                $alerta.html(`<div class="alert alert-warning border-0 rounded-4 small">Ingresa un monto válido.</div>`);
                return;
            }
            if (amount > saldoActual) {
                $alerta.html(`<div class="alert alert-danger border-0 rounded-4 small">Saldo insuficiente.</div>`);
                return;
            }

            // Restar saldo y registrar
            localStorage.setItem('alke_balance', saldoActual - amount);
            registrarMovimiento('egreso', amount, `Transferencia a ${destinatario}`);

            $alerta.html(`
                <div class="alert text-center border-0 rounded-4" style="background-color: #b0d4db; color: #234b53;">
                    Envío de <strong>${formateador.format(amount)}</strong> realizado a ${destinatario}.
                </div>
            `);
            $('button[type="submit"]').prop('disabled', true);
            setTimeout(() => { window.location.href = 'menu.html'; }, 1500);
        });
    }