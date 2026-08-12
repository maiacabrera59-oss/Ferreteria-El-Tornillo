const API_URL = 'http://localhost:3000/api';

document.addEventListener('DOMContentLoaded', () => {
    cargarCategorias();
    cargarProductos();
    cargarMovimientos();
    cargarValorTotalStock();

    document.getElementById('form-producto')
        .addEventListener('submit', crearProducto);

    document.getElementById('btn-todos')
        .addEventListener('click', (e) => {
            cambiarFiltro(e.target);
            document.getElementById('buscarProducto').value = '';
            cargarProductos(false);
        });

    document.getElementById('btn-reponer')
        .addEventListener('click', (e) => {
            cambiarFiltro(e.target);
            document.getElementById('buscarProducto').value = '';
            cargarProductos(true);
        });

    document.getElementById('buscarProducto')
        .addEventListener('input', buscarProductos);
});

function cambiarFiltro(boton) {
    document.querySelectorAll('.btn-filter').forEach(btn => {
        btn.classList.remove('active');
    });

    boton.classList.add('active');
}

function extraerId(obj) {
    const candidatos = [
        'idcategoria',
        'IdCategoria',
        'idCategoria',
        'ID',
        'Id',
        'id',
        'CategoriaId',
        'categoriaId'
    ];

    for (const c of candidatos) {
        if (obj[c] !== undefined && obj[c] !== null) {
            return obj[c];
        }
    }

    for (const k in obj) {
        if (typeof obj[k] === 'number') {
            return obj[k];
        }
    }

    return undefined;
}

function extraerNombre(obj) {
    const candidatos = [
        'Nombre',
        'nombre',
        'NOMBRE',
        'Categoria',
        'categoria',
        'Descripcion',
        'descripcion'
    ];

    for (const c of candidatos) {
        if (obj[c] !== undefined && obj[c] !== null) {
            return obj[c];
        }
    }

    for (const k in obj) {
        if (typeof obj[k] === 'string') {
            return obj[k];
        }
    }

    return '(sin nombre)';
}

function extraerValorTotal(obj) {
    const candidatos = [
        'ValorTotal',
        'valorTotal',
        'VALORTOTAL',
        'ValorTotalStock',
        'valorTotalStock',
        'Total',
        'total'
    ];

    for (const c of candidatos) {
        if (obj[c] !== undefined && obj[c] !== null) {
            return obj[c];
        }
    }

    for (const k in obj) {
        if (typeof obj[k] === 'number') {
            return obj[k];
        }
    }

    return 0;
}

async function cargarValorTotalStock() {
    try {
        const res = await fetch(`${API_URL}/productos/valor-total`);

        if (!res.ok) {
            throw new Error('Error al obtener el valor total del stock');
        }

        const data = await res.json();
        const valor = extraerValorTotal(data ?? {});

        const elemento = document.getElementById('valor-total-stock');

        if (elemento) {
            elemento.textContent =
                `$ ${Number(valor).toLocaleString('es-AR', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2
                })}`;
        }

    } catch (err) {
        console.error(
            'Error al obtener el valor total del stock:',
            err
        );
    }
}

async function cargarCategorias() {
    try {
        const res = await fetch(`${API_URL}/categorias`);

        if (!res.ok) {
            throw new Error('Error al obtener categorías');
        }

        const categorias = await res.json();

        const select = document.getElementById('idCategoria');

        if (!select) {
            return;
        }

        select.innerHTML = `
            <option value="" disabled selected>
                Seleccione una categoría
            </option>
        `;

        categorias.forEach(cat => {
            const id = extraerId(cat);
            const nombre = extraerNombre(cat);

            if (id === undefined) {
                return;
            }

            const option = document.createElement('option');

            option.value = String(id);
            option.textContent = nombre;

            select.appendChild(option);
        });

    } catch (err) {
        console.error(
            'Error al obtener categorías:',
            err
        );
    }
}

async function cargarProductos(aReponer = false) {
    const endpoint = aReponer
        ? `${API_URL}/productos/a-reponer`
        : `${API_URL}/productos`;

    try {
        const res = await fetch(endpoint);

        if (!res.ok) {
            throw new Error('Error al obtener productos');
        }

        const productos = await res.json();

        renderizarProductos(productos);

    } catch (err) {
        console.error(
            'Error al obtener productos:',
            err
        );
    }
}

async function buscarProductos() {
    const texto = document
        .getElementById('buscarProducto')
        .value
        .trim();

    if (texto === '') {
        const filtroReponer = document
            .getElementById('btn-reponer')
            .classList
            .contains('active');

        await cargarProductos(filtroReponer);
        return;
    }

    try {
        const res = await fetch(
            `${API_URL}/productos/buscar?texto=${encodeURIComponent(texto)}`
        );

        if (!res.ok) {
            throw new Error('Error al buscar productos');
        }

        let productos = await res.json();

        const filtroReponer = document
            .getElementById('btn-reponer')
            .classList
            .contains('active');

        if (filtroReponer) {
            productos = productos.filter(producto => {
                const stockActual =
                    producto.StockActual ??
                    producto.stockActual;

                const stockMinimo =
                    producto.StockMinimo ??
                    producto.stockMinimo;

                return stockActual <= stockMinimo;
            });
        }

        renderizarProductos(productos);

    } catch (err) {
        console.error(
            'Error al buscar productos:',
            err
        );
    }
}

function renderizarProductos(productos) {
    const contenedor =
        document.getElementById('lista-productos');

    if (!contenedor) {
        return;
    }

    contenedor.innerHTML = '';

    if (!productos || productos.length === 0) {
        contenedor.innerHTML = `
            <p style="text-align:center; color:#666;">
                No hay productos para mostrar.
            </p>
        `;
        return;
    }

    productos.forEach(p => {
        const card = document.createElement('div');

        card.className = 'product-card';

        const idProd =
            p.IdProducto ??
            p.idProducto;

        const nombre =
            p.Nombre ??
            p.nombre ??
            'Sin nombre';

        const categoria =
            p.Categoria ??
            p.categoria ??
            'Sin categoría';

        const precio =
            p.Precio ??
            p.precio ??
            0;

        const stockActual =
            p.StockActual ??
            p.stockActual ??
            0;

        const stockMinimo =
            p.StockMinimo ??
            p.stockMinimo ??
            0;

        const aReponer =
            p.aReponer === 1 ||
            p.aReponer === true ||
            stockActual <= stockMinimo;

        card.innerHTML = `
            <h3>${nombre}</h3>

            <p>
                <strong>Categoría:</strong>
                ${categoria}
            </p>

            <p>
                <strong>Precio:</strong>
                $ ${Number(precio).toLocaleString('es-AR', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2
                })}
            </p>

            <p>
                <strong>Stock:</strong>
                ${stockActual} u.
                (mínimo: ${stockMinimo})
            </p>

            ${
                aReponer
                    ? '<span class="badge-reponer">Reponer</span>'
                    : ''
            }

            <div class="stock-actions">

                <input
                    type="number"
                    id="cant-${idProd}"
                    value="1"
                    min="1"
                >

                <button
                    class="btn-action btn-ingreso"
                    onclick="ajustarStock(${idProd}, 1)"
                >
                    + Ingreso
                </button>

                <button
                    class="btn-action btn-egreso"
                    onclick="ajustarStock(${idProd}, -1)"
                >
                    - Egreso
                </button>

            </div>
        `;

        contenedor.appendChild(card);
    });
}

async function crearProducto(e) {
    e.preventDefault();

    const selectCat =
        document.getElementById('idCategoria');

    const valorSeleccionado =
        selectCat.value;

    const idCategoriaVal =
        Number(valorSeleccionado);

    if (
        !valorSeleccionado ||
        isNaN(idCategoriaVal) ||
        idCategoriaVal <= 0
    ) {
        alert('Seleccione una categoría válida de la lista.');
        return;
    }

    const nuevoProducto = {
        nombre: document
            .getElementById('nombre')
            .value
            .trim(),

        idCategoria: idCategoriaVal,

        precio: parseFloat(
            document
                .getElementById('precio')
                .value
        ),

        stockActual: parseInt(
            document
                .getElementById('stockActual')
                .value,
            10
        ),

        stockMinimo: parseInt(
            document
                .getElementById('stockMinimo')
                .value,
            10
        )
    };

    if (
        !nuevoProducto.nombre ||
        isNaN(nuevoProducto.precio) ||
        isNaN(nuevoProducto.stockActual) ||
        isNaN(nuevoProducto.stockMinimo)
    ) {
        alert('Complete todos los campos correctamente.');
        return;
    }

    try {
        const res = await fetch(
            `${API_URL}/productos`,
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(nuevoProducto)
            }
        );

        const data = await res.json();

        if (!res.ok) {
            alert(
                data.error ||
                'No se pudo registrar el producto.'
            );
            return;
        }

        alert('Producto registrado exitosamente');

        document
            .getElementById('form-producto')
            .reset();

        selectCat.selectedIndex = 0;

        document
            .getElementById('buscarProducto')
            .value = '';

        await cargarProductos();
        await cargarValorTotalStock();

    } catch (err) {
        console.error(
            'Error al registrar producto:',
            err
        );

        alert('No se pudo conectar con el servidor.');
    }
}

async function ajustarStock(idProducto, signo) {
    const input =
        document.getElementById(`cant-${idProducto}`);

    if (!input) {
        return;
    }

    const cantidadVal =
        parseInt(input.value, 10);

    if (
        isNaN(cantidadVal) ||
        cantidadVal <= 0
    ) {
        alert('Ingrese una cantidad válida');
        return;
    }

    const cantidadFinal =
        cantidadVal * signo;

    try {
        const res = await fetch(
            `${API_URL}/productos/ajuste-stock`,
            {
                method: 'POST',

                headers: {
                    'Content-Type': 'application/json'
                },

                body: JSON.stringify({
                    idProducto,
                    cantidad: cantidadFinal
                })
            }
        );

        const data = await res.json();

        if (!res.ok) {
            alert(
                data.error ||
                'No se pudo actualizar el stock.'
            );
            return;
        }

        const filtroReponer =
            document
                .getElementById('btn-reponer')
                .classList
                .contains('active');

        const textoBusqueda =
            document
                .getElementById('buscarProducto')
                .value
                .trim();

        if (textoBusqueda !== '') {
            await buscarProductos();
        } else {
            await cargarProductos(filtroReponer);
        }

        await cargarMovimientos();
        await cargarValorTotalStock();

    } catch (err) {
        console.error(
            'Error al actualizar stock:',
            err
        );

        alert('No se pudo conectar con el servidor.');
    }
}

async function cargarMovimientos() {
    try {
        const res = await fetch(
            `${API_URL}/productos/movimientos`
        );

        if (!res.ok) {
            throw new Error(
                'Error al obtener movimientos'
            );
        }

        const movimientos =
            await res.json();

        renderizarMovimientos(movimientos);

    } catch (err) {
        console.error(
            'Error al cargar historial:',
            err
        );
    }
}

function renderizarMovimientos(movimientos) {
    const tbody =
        document.getElementById('lista-movimientos');

    if (!tbody) {
        return;
    }

    tbody.innerHTML = '';

    if (
        !movimientos ||
        movimientos.length === 0
    ) {
        tbody.innerHTML = `
            <tr>
                <td colspan="4" style="text-align:center;">
                    No hay movimientos registrados.
                </td>
            </tr>
        `;
        return;
    }

    movimientos.forEach(movimiento => {
        const producto =
            movimiento.Producto ??
            movimiento.producto ??
            'Sin producto';

        const cantidad =
            movimiento.Cantidad ??
            movimiento.cantidad ??
            0;

        const fecha =
            movimiento.Fecha ??
            movimiento.fecha;

        const fila =
            document.createElement('tr');

        const esIngreso =
            Number(cantidad) > 0;

        const tipo =
            esIngreso
                ? 'Ingreso'
                : 'Egreso';

        const clase =
            esIngreso
                ? 'movimiento-ingreso'
                : 'movimiento-egreso';

        const cantidadMostrar =
            esIngreso
                ? `+${cantidad}`
                : cantidad;

        const fechaFormateada =
            formatearFecha(fecha);

        fila.innerHTML = `
            <td>${producto}</td>

            <td class="${clase}">
                ${tipo}
            </td>

            <td class="${clase}">
                ${cantidadMostrar}
            </td>

            <td>
                ${fechaFormateada}
            </td>
        `;

        tbody.appendChild(fila);
    });
}

function formatearFecha(fecha) {
    if (!fecha) {
        return '-';
    }

    const fechaObj =
        new Date(fecha);

    if (
        isNaN(
            fechaObj.getTime()
        )
    ) {
        return fecha;
    }

    return fechaObj.toLocaleString(
        'es-AR',
        {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        }
    );
}