const API_URL = 'http://localhost:3000/api';

document.addEventListener('DOMContentLoaded', () => {
  cargarCategorias();
  cargarProductos();

  document.getElementById('form-producto').addEventListener('submit', crearProducto);
  
  document.getElementById('btn-todos').addEventListener('click', (e) => {
    cambiarFiltro(e.target);
    cargarProductos(false);
  });

  document.getElementById('btn-reponer').addEventListener('click', (e) => {
    cambiarFiltro(e.target);
    cargarProductos(true);
  });
});

function cambiarFiltro(boton) {
  document.querySelectorAll('.btn-filter').forEach(btn => btn.classList.remove('active'));
  boton.classList.add('active');
}

// Busca el campo id/nombre sin importar cómo lo devuelva el SP (mayúsculas, alias distinto, etc.)
function extraerId(obj) {
  const candidatos = ['idcategoria', 'IdCategoria', 'idCategoria', 'ID', 'Id', 'id', 'CategoriaId', 'categoriaId'];
  for (const c of candidatos) {
    if (obj[c] !== undefined && obj[c] !== null) return obj[c];
  }
  // Fallback: primer valor numérico del registro
  for (const k in obj) {
    if (typeof obj[k] === 'number') return obj[k];
  }
  return undefined;
}

function extraerNombre(obj) {
  const candidatos = ['Nombre', 'nombre', 'NOMBRE', 'Categoria', 'categoria', 'Descripcion', 'descripcion'];
  for (const c of candidatos) {
    if (obj[c] !== undefined && obj[c] !== null) return obj[c];
  }
  // Fallback: primer valor de texto del registro
  for (const k in obj) {
    if (typeof obj[k] === 'string') return obj[k];
  }
  return '(sin nombre)';
}

// Cargar select de categorías asegurando la asignación del ID
async function cargarCategorias() {
  try {
    const res = await fetch(`${API_URL}/categorias`);
    const categorias = await res.json();

    if (categorias.length) {
      console.log('Ejemplo de categoría devuelta por la API:', categorias[0]);
    }

    const select = document.getElementById('idCategoria');
    select.innerHTML = '<option value="" disabled selected>Seleccione una categoría</option>';

    categorias.forEach(cat => {
      const id = extraerId(cat);
      const nombre = extraerNombre(cat);

      if (id === undefined) {
        console.warn('No se pudo determinar el ID de esta categoría, se omite del combo:', cat);
        return;
      }

      const option = document.createElement('option');
      option.value = String(id);
      option.textContent = nombre;
      select.appendChild(option);
    });
  } catch (err) {
    console.error('Error al obtener categorías:', err);
  }
}

// Cargar productos
async function cargarProductos(aReponer = false) {
  const endpoint = aReponer ? `${API_URL}/productos/a-reponer` : `${API_URL}/productos`;

  try {
    const res = await fetch(endpoint);
    const productos = await res.json();
    renderizarProductos(productos);
  } catch (err) {
    console.error('Error al obtener productos:', err);
  }
}

// Renderizar tarjetas en el DOM
function renderizarProductos(productos) {
  const contenedor = document.getElementById('lista-productos');
  contenedor.innerHTML = '';

  if (productos.length === 0) {
    contenedor.innerHTML = '<p style="text-align:center; color:#666;">No hay productos para mostrar.</p>';
    return;
  }

  productos.forEach(p => {
    const card = document.createElement('div');
    card.className = 'product-card';

    const idProd = p.IdProducto ?? p.idProducto;
    const nombre = p.Nombre ?? p.nombre;
    const categoria = p.Categoria ?? p.categoria ?? 'Sin categoría';
    const precio = p.Precio ?? p.precio;
    const stockActual = p.StockActual ?? p.stockActual;
    const stockMinimo = p.StockMinimo ?? p.stockMinimo;
    const aReponer = p.aReponer === 1 || stockActual <= stockMinimo;

    card.innerHTML = `
      <h3>${nombre}</h3>
      <p><strong>Categoría:</strong> ${categoria}</p>
      <p><strong>Precio:</strong> $ ${Number(precio).toLocaleString('es-AR', { minimumFractionDigits: 2 })}</p>
      <p><strong>Stock:</strong> ${stockActual} u. (mínimo: ${stockMinimo})</p>
      ${aReponer ? '<span class="badge-reponer">Reponer</span>' : ''}
      
      <div class="stock-actions">
        <input type="number" id="cant-${idProd}" value="1" min="1">
        <button class="btn-action btn-ingreso" onclick="ajustarStock(${idProd}, 1)">+ Ingreso</button>
        <button class="btn-action btn-egreso" onclick="ajustarStock(${idProd}, -1)">- Egreso</button>
      </div>
    `;

    contenedor.appendChild(card);
  });
}

// Crear Producto
async function crearProducto(e) {
  e.preventDefault();

  const selectCat = document.getElementById('idCategoria');
  const valorSeleccionado = selectCat.value;
  const idCategoriaVal = Number(valorSeleccionado);

  if (!valorSeleccionado || isNaN(idCategoriaVal) || idCategoriaVal <= 0) {
    alert('Seleccione una categoría válida de la lista.');
    return;
  }

  const nuevoProducto = {
    nombre: document.getElementById('nombre').value.trim(),
    idCategoria: idCategoriaVal,
    precio: parseFloat(document.getElementById('precio').value),
    stockActual: parseInt(document.getElementById('stockActual').value, 10),
    stockMinimo: parseInt(document.getElementById('stockMinimo').value, 10)
  };

  try {
    const res = await fetch(`${API_URL}/productos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(nuevoProducto)
    });

    const data = await res.json();

    if (!res.ok) {
      alert(data.error);
      return;
    }

    alert('Producto registrado exitosamente');
    document.getElementById('form-producto').reset();
    selectCat.selectedIndex = 0;
    cargarProductos();
  } catch (err) {
    console.error('Error al registrar producto:', err);
  }
}

// Ajustar Stock
async function ajustarStock(idProducto, signo) {
  const input = document.getElementById(`cant-${idProducto}`);
  const cantidadVal = parseInt(input.value, 10);

  if (isNaN(cantidadVal) || cantidadVal <= 0) {
    alert('Ingrese una cantidad válida');
    return;
  }

  const cantidadFinal = cantidadVal * signo;

  try {
    const res = await fetch(`${API_URL}/productos/ajuste-stock`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idProducto, cantidad: cantidadFinal })
    });

    const data = await res.json();

    if (!res.ok) {
      alert(data.error);
      return;
    }

    const filtroReponer = document.getElementById('btn-reponer').classList.contains('active');
    cargarProductos(filtroReponer);
  } catch (err) {
    console.error('Error al actualizar stock:', err);
  }
}