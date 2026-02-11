
const SENHA_ADMIN = "1234";
let produtos = [];
let carrinho = [];
let produtoEditandoId = null;

async function carregarProdutos() {
  const res = await fetch("/produtos");
  produtos = await res.json();
  mostrarCatalogo();
  mostrarProdutosAdmin();
}

function loginAdmin() {
  const senha = document.getElementById("admin-senha").value;
  if (senha === SENHA_ADMIN) {
    document.getElementById("admin-login").style.display = "none";
    document.getElementById("admin-area").style.display = "block";
  } else alert("Senha incorreta!");
}

async function adicionarProduto() {
  const nome = document.getElementById("nome-produto").value;
  const preco = parseFloat(document.getElementById("preco-produto").value);
  const imagemInput = document.getElementById("imagem-produto");
  const arquivo = imagemInput.files[0];

  if (!nome || isNaN(preco) || preco <= 0)
    return alert("Preencha corretamente.");

  let imagemBase64 = "";

  if (arquivo) {
    const reader = new FileReader();
    reader.onload = async function (e) {
      imagemBase64 = e.target.result;
      await salvarProduto(nome, preco, imagemBase64);
    };
    reader.readAsDataURL(arquivo);
  } else {
    await salvarProduto(nome, preco, "");
  }
}

async function salvarProduto(nome, preco, imagem) {
  if (produtoEditandoId) {
    await fetch(`/produtos/${produtoEditandoId}`, {
      method: "PUT",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({ nome, preco, imagem, ativo: 1 })
    });
    produtoEditandoId = null;
  } else {
    await fetch("/produtos", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({ nome, preco, imagem })
    });
  }

  limparFormulario();
  carregarProdutos();
}

function limparFormulario() {
  document.getElementById("nome-produto").value = "";
  document.getElementById("preco-produto").value = "";
  document.getElementById("imagem-produto").value = "";
}

function mostrarProdutosAdmin() {
  const lista = document.getElementById("lista-admin");
  lista.innerHTML = "";

  produtos.forEach(p => {
    lista.innerHTML += `
      <li>
        ${p.nome} - R$ ${p.preco.toFixed(2)}
        ${p.ativo ? "(Disponível)" : "(Indisponível)"}
        <button onclick="removerProduto(${p.id})">Remover</button>
        <button onclick="ativarProduto(${p.id})">Ativar</button>
        <button onclick="excluirProduto(${p.id})" style="color:red;">Excluir</button>
      </li>
    `;
  });
}

async function removerProduto(id) {
  const p = produtos.find(x => x.id === id);
  await fetch(`/produtos/${id}`, {
    method: "PUT",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify({ ...p, ativo: 0 })
  });
  carregarProdutos();
}

async function ativarProduto(id) {
  const p = produtos.find(x => x.id === id);
  await fetch(`/produtos/${id}`, {
    method: "PUT",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify({ ...p, ativo: 1 })
  });
  carregarProdutos();
}

async function excluirProduto(id) {
  if (!confirm("Tem certeza que deseja excluir?")) return;
  await fetch(`/produtos/${id}`, { method: "DELETE" });
  carregarProdutos();
}

function mostrarCatalogo() {
  const catalogo = document.getElementById("catalogo");
  catalogo.innerHTML = "";

  produtos.filter(p => p.ativo).forEach(p => {
    catalogo.innerHTML += `
      <div class="produto">
        ${p.imagem ? `<img src="${p.imagem}" style="max-width:150px;"><br>` : ""}
        <h3>${p.nome}</h3>
        <p>R$ ${p.preco.toFixed(2)}</p>
        <button onclick="adicionarAoCarrinho(${p.id})">Adicionar ao Carrinho</button>
      </div>
    `;
  });
}

function adicionarAoCarrinho(id) {
  const produto = produtos.find(p => p.id === id);
  const existente = carrinho.find(item => item.id === id);

  if (existente) existente.quantidade++;
  else carrinho.push({ id, nome: produto.nome, preco: produto.preco, quantidade: 1 });

  mostrarCarrinho();
}

function removerDoCarrinho(index) {
  carrinho.splice(index, 1);
  mostrarCarrinho();
}

function mostrarCarrinho() {
  const lista = document.getElementById("carrinho-lista");
  const totalDiv = document.getElementById("valor-total");
  lista.innerHTML = "";

  let total = 0;
  carrinho.forEach((item, index) => {
    const subtotal = item.preco * item.quantidade;
    total += subtotal;

    lista.innerHTML += `
      <li>
        ${item.nome} - R$ ${item.preco.toFixed(2)} x ${item.quantidade}
        = R$ ${subtotal.toFixed(2)}
        <button onclick="removerDoCarrinho(${index})" style="color:red;">Remover</button>
      </li>
    `;
  });

  totalDiv.innerHTML = `<strong>Total: R$ ${total.toFixed(2)}</strong>`;
}

function enviarPedido() {
  if (carrinho.length === 0) return alert("Carrinho está vazio!");

  let texto = "Pedido:%0A";
  carrinho.forEach(p => {
    texto += `- ${p.nome} x ${p.quantidade} - R$ ${(p.preco * p.quantidade).toFixed(2)}%0A`;
  });

  const total = carrinho.reduce((s,p)=>s+(p.preco*p.quantidade),0);
  texto += `%0ATotal: R$ ${total.toFixed(2)}`;

  const numero = "5585999163119";
  window.open(`https://wa.me/${numero}?text=${texto}`, "_blank");
}

carregarProdutos();
