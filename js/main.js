const btnNew = document.getElementById("new");
const btnCancel = document.getElementById("cancel");
const btnCreate = document.getElementById("create");

// Variable para saber si estamos editando (guarda el id) o creando (null)
let editandoId = null;

btnNew.addEventListener("click", () => {
  document.getElementById("formulario").classList.remove("hidden");
  btnNew.disabled = true;
});

btnCancel.addEventListener("click", () => {
  document.getElementById("formulario").classList.add("hidden");
  btnNew.disabled = false;
  // Al cancelar, limpiamos el modo edición
  editandoId = null;
  document.getElementById("formData").reset();
  document.getElementById("create").textContent = "Crear";
});

async function sendData() {
  btnCreate.disabled = true;
  try {
    const name        = document.getElementById("name").value;
    const lastname    = document.getElementById("lastname").value;
    const birthdate   = document.getElementById("birthdate").value;
    const description = document.getElementById("description").value;
    const url         = document.getElementById("url").value;

    if (editandoId === null) {
      // ── CREAR ──────────────────────────────────────
      await fetch("http://localhost:3000/micaela", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, url, lastname, description, birthdate }),
      });
    } else {
      // ── EDITAR (PUT) ────────────────────────────────
      await fetch(`http://localhost:3000/micaela/${editandoId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, url, lastname, description, birthdate }),
      });
      editandoId = null;
      document.getElementById("create").textContent = "Crear";
    }

    // Cerrar formulario y refrescar lista
    document.getElementById("formulario").classList.add("hidden");
    btnNew.disabled = false;
    document.getElementById("formData").reset();
    await renderData();

  } catch (e) {
    console.error(e);
  } finally {
    btnCreate.disabled = false;
  }
}

document.getElementById("formulario").addEventListener("submit", (event) => {
  event.preventDefault();
  sendData();
});

async function getData() {
  const response = await fetch("http://localhost:3000/micaela");
  const data = await response.json();
  return data;
}

// ── ELIMINAR ────────────────────────────────────────
async function deleteData(id) {
  if (!confirm("¿Estás seguro de eliminar este registro?")) return;
  await fetch(`http://localhost:3000/micaela/${id}`, { method: "DELETE" });
  await renderData();
}

// ── INICIAR EDICIÓN ─────────────────────────────────
function startEdit(element) {
  editandoId = element.id;

  // Llenar el formulario con los datos del registro
  document.getElementById("name").value        = element.name;
  document.getElementById("lastname").value    = element.lastname;
  document.getElementById("url").value         = element.url;
  document.getElementById("birthdate").value   = element.birthdate || "";
  document.getElementById("description").value = element.description;

  // Cambiar texto del botón para que se note que es edición
  document.getElementById("create").textContent = "Actualizar";

  // Mostrar formulario
  document.getElementById("formulario").classList.remove("hidden");
  btnNew.disabled = true;
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// ── RENDERIZAR LISTA ────────────────────────────────
async function renderData() {
  const containerData = document.getElementById("data");
  containerData.innerHTML = ""; // limpiar antes de volver a pintar

  try {
    let data = await getData();

    // Buscador: filtrar por name o lastname
    const search = document.getElementById("search-input");
    if (search && search.value.trim() !== "") {
      const texto = search.value.trim().toLowerCase();
      data = data.filter(
        (el) =>
          el.name.toLowerCase().includes(texto) ||
          el.lastname.toLowerCase().includes(texto)
      );
    }

    if (data.length === 0) {
      containerData.innerText = "No hay datos para mostrar";
      return;
    }

    data.forEach((element) => {
      const { name, lastname, url, description, birthdate, color, id } = element;
      const card = document.createElement("div");
      card.innerHTML = `<div
        class="bg-${color ? color : "pink"}-100 p-3 rounded rounded-lg flex flex-col items-center space-y-2"
      >
        <article>
          <h3 class="text-2xl font-bold">${name} ${lastname}</h3>
        </article>
        <figure class="flex flex-col items-center space-y-2 h-60 w-64 md:w-100">
          <img src="${url}" alt="${name} ${lastname}" />
          <span class="text-lg text-stone-500">Edad: ${birthdate}</span>
        </figure>
        <article class="text-justify p-3">
          <p>${description}</p>
        </article>
        <section id="actions" class="flex justify-around w-full py-2">
          <div>
            <button class="btn-editar bg-orange-300 hover:bg-amber-500 hover:text-stone-100 px-5 py-2 rounded" data-id="${id}">Editar</button>
          </div>
          <div></div>
          <div>
            <button class="btn-eliminar bg-red-400 hover:text-stone-100 hover:bg-red-600 px-5 py-2 rounded" data-id="${id}">Eliminar</button>
          </div>
        </section>
      </div>`;
      containerData.appendChild(card);

      // Evento al botón Eliminar de esta tarjeta
      card.querySelector(".btn-eliminar").addEventListener("click", () => {
        deleteData(id);
      });

      // Evento al botón Editar de esta tarjeta
      card.querySelector(".btn-editar").addEventListener("click", () => {
        startEdit(element);
      });
    });

  } catch {
    containerData.innerText = "No hay datos para mostrar";
  }
}

// ── BUSCADOR ────────────────────────────────────────
document.getElementById("search").addEventListener("click", () => {
  renderData();
});

// ── INICIO ──────────────────────────────────────────
document.addEventListener("DOMContentLoaded", renderData);
