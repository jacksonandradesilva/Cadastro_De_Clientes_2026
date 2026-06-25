function showToast(message, type) {
  const container = document.getElementById("toast-container");
  if (!container) {
    return;
  }

  const toast = document.createElement("div");
  toast.className = `toast toast-${type || "info"}`;
  toast.textContent = message;

  container.appendChild(toast);

  requestAnimationFrame(() => {
    toast.classList.add("show");
  });

  setTimeout(() => {
    toast.classList.remove("show");
    setTimeout(() => toast.remove(), 250);
  }, 2600);
}

async function deleteCustomer(id) {
  if (!confirm("Tem certeza que deseja excluir este cliente?")) {
    return;
  }

  try {
    const response = await fetch(`/customers/${id}`, { method: "DELETE" });

    if (response.status === 404) {
      showToast("Cliente nao encontrado.", "error");
      return;
    }

    if (!response.ok) {
      throw new Error(`Falha na exclusão (status ${response.status}).`);
    }

    showToast("Cliente excluido com sucesso!", "success");
    setTimeout(() => {
      window.location.href = "/customers/";
    }, 700);
  } catch (error) {
    showToast(`Erro ao excluir cliente: ${error.message}`, "error");
  }
}