document.addEventListener('DOMContentLoaded', () => {
  // Elementos principais
  const abrirSacolaBtn = document.querySelector('.abrir-sacola');
  const sacolaContainer = document.querySelector('.sacola-container');
  const overlay = document.querySelector('.overlay');
  const searchInput = document.getElementById('searchInput');
  const contadorSacola = document.getElementById('contador-sacola');
  const sliderImgs = document.querySelectorAll('.slider img');
  const prevBtn = document.querySelector('.prev');
  const nextBtn = document.querySelector('.next');

  let sacola = JSON.parse(localStorage.getItem('sacola')) || [];
  atualizarSacola();
  atualizarContadorSacola(); 
  let currentSlide = 0;
  let slideInterval;

  // 🖼️ Slider
  function showImage(index) {
    sliderImgs.forEach(img => img.classList.remove('active'));
    sliderImgs[index].classList.add('active');
  }

  function nextImage() {
    currentSlide = (currentSlide + 1) % sliderImgs.length;
    showImage(currentSlide);
  }

  function prevImage() {
    currentSlide = (currentSlide - 1 + sliderImgs.length) % sliderImgs.length;
    showImage(currentSlide);
  }

  function resetInterval() {
    clearInterval(slideInterval);
    slideInterval = setInterval(nextImage, 4000);
  }

  showImage(currentSlide);
  slideInterval = setInterval(nextImage, 4000);
  nextBtn.addEventListener('click', () => { nextImage(); resetInterval(); });
  prevBtn.addEventListener('click', () => { prevImage(); resetInterval(); });

  // 🔍 Pesquisa
  searchInput.addEventListener('keypress', e => {
    if (e.key === 'Enter') search();
  });

  function search() {
    const termo = searchInput.value.toLowerCase();
    document.querySelectorAll('.produto').forEach(produto => {
      const nome = produto.querySelector('h2').textContent.toLowerCase();
      produto.style.display = nome.includes(termo) ? 'block' : 'none';
    });
  }

  window.limparFiltro = function () {
    searchInput.value = '';
    document.querySelectorAll('.produto').forEach(p => p.style.display = 'block');
  };

  // 🛍️ Sacola
  abrirSacolaBtn.addEventListener('click', e => {
    e.preventDefault();
    sacolaContainer.classList.toggle('aberta');
    overlay.classList.toggle('ativa');
  });

  overlay.addEventListener('click', fecharSacola);

  document.addEventListener('click', e => {
    const clicouFora = !sacolaContainer.contains(e.target) && !abrirSacolaBtn.contains(e.target);
    const clicouNoRemover = e.target.closest('.remover-btn');
    if (sacolaContainer.classList.contains('aberta') && clicouFora && !clicouNoRemover) {
      fecharSacola();
    }
  });

  function fecharSacola() {
    sacolaContainer.classList.remove('aberta');
    overlay.classList.remove('ativa');
  }

  function mostrarMensagemCarrinho(nomeProduto) {
    const msg = document.createElement('div');
    msg.className = 'mensagem-carrinho';
    msg.textContent = `${nomeProduto} adicionado à sacola!`;
    document.body.appendChild(msg);
    setTimeout(() => msg.remove(), 2500);
  }

  function atualizarContadorSacola() {
    const totalItens = sacola.reduce((acc, item) => acc + item.quantidade, 0);
    contadorSacola.textContent = totalItens;
    contadorSacola.style.display = totalItens > 0 ? 'inline-block' : 'none';
    contadorSacola.style.animation = 'none';
    void contadorSacola.offsetWidth;
    contadorSacola.style.animation = 'pulse 0.3s ease';
  }

  window.adicionarAoCarrinho = function (nome, preco, imagem) {
    const itemExistente = sacola.find(item => item.nome === nome);
    if (itemExistente) {
      itemExistente.quantidade++;
    } else {
      sacola.push({ nome, preco, imagem, quantidade: 1 });
    }
    atualizarSacola();
    atualizarContadorSacola();
    sacolaContainer.classList.add('aberta');
    overlay.classList.add('ativa');
    mostrarMensagemCarrinho(nome);
    localStorage.setItem('sacola', JSON.stringify(sacola));
  };

  window.removerItem = function (index) {
    const container = document.getElementById('sacola-itens');
    const itemElement = container.children[index];
    itemElement.classList.add('fade-out');
    setTimeout(() => {
      sacola.splice(index, 1);
    }, 400);
    localStorage.setItem('sacola', JSON.stringify(sacola));
    atualizarSacola();
    atualizarContadorSacola();
};

  window.alterarQtd = function (index, novaQtd) {
    sacola[index].quantidade = parseInt(novaQtd);
    atualizarSacola();
    atualizarContadorSacola();
    localStorage.setItem('sacola', JSON.stringify(sacola));
  };

  function atualizarSacola() {
    const container = document.getElementById('sacola-itens');
    container.innerHTML = '';
    let subtotal = 0;

    sacola.forEach((item, index) => {
      subtotal += item.preco * item.quantidade;
      container.innerHTML += `
        <div class="item">
          <img src="${item.imagem}" alt="${item.nome}" width="60">
          <p>${item.nome} - R$ ${item.preco.toFixed(2)}</p>
          <input type="number" min="1" value="${item.quantidade}" onchange="alterarQtd(${index}, this.value)">
          <div class="lixeira">
            <button class="remover-btn" onclick="removerItem(${index})">
              <i class="fas fa-trash-alt"></i>
            </button>
          </div>
        </div>
      `;
    });

    document.getElementById('subtotal').textContent = subtotal.toFixed(2);
    document.getElementById('total').textContent = subtotal.toFixed(2);
  }

  const voltarLojaBtn = document.getElementById('voltar-loja');

if (voltarLojaBtn) {
  voltarLojaBtn.addEventListener('click', () => {
    fecharSacola(); // Fecha a sacola
    formCliente.style.display = 'none'; // Esconde o formulário, se estiver aberto
    botaoFinalizar.style.display = 'inline-block'; // Reexibe o botão de finalizar
  });
}

  window.calcularFrete = function () {
    const cep = document.getElementById('cep').value;
    const freteInfo = document.getElementById('frete-info');
    if (cep.length === 8) {
      freteInfo.textContent = 'Frete: R$ 15,00';
      const subtotal = parseFloat(document.getElementById('subtotal').textContent);
      document.getElementById('total').textContent = (subtotal + 15).toFixed(2);
    } else {
      freteInfo.textContent = 'CEP inválido';
    }
  };

  const botaoFinalizar = document.getElementById('finalizar-compra');
const formCliente = document.getElementById('formCliente');

if (botaoFinalizar && formCliente) {
  botaoFinalizar.addEventListener('click', function () {
    if (sacola.length === 0) {
    alert('Sua sacola está vazia. Adicione produtos antes de finalizar o pedido.');
    formCliente.style.display = 'none';
    botaoFinalizar.style.display = 'inline-block';
    return;
  }
  const total = sacola.reduce((acc, item) => acc + item.preco * item.quantidade, 0);
  if (total <= 0) {
    alert('O total do pedido está zerado. Adicione pelo menos um item à sacola.');
    formCliente.style.display = 'none';
    botaoFinalizar.style.display = 'inline-block';
    return;
  }
    formCliente.style.display = 'block';
    this.style.display = 'none';
  });

  formCliente.addEventListener('submit', function (e) {
    e.preventDefault();

    const nome = document.getElementById('nome').value.trim();
    const email = document.getElementById('email').value.trim();
    const endereco = document.getElementById('endereco').value.trim();
    const formaPagamento = document.getElementById('formaPagamento').value;

    if (!nome || !email || !endereco || !formaPagamento) {
      alert('Por favor, preencha todos os campos.');
      return;
    }

    let mensagem = `Olá! Quero finalizar minha compra com os seguintes itens:\n\n`;

    sacola.forEach(item => {
      mensagem += `• ${item.quantidade}x ${item.nome} - R$${item.preco.toFixed(2)}\n`;
    });

    const total = sacola.reduce((acc, item) => acc + item.preco * item.quantidade, 0);
    mensagem += `\n💰 Total: R$${total.toFixed(2)}\n`;
    mensagem += `\n👤 Nome: ${nome}\n📧 Email: ${email}\n🏠 Endereço: ${endereco}\n💳 Forma de pagamento: ${formaPagamento}`;

    const numeroEmpresa = '55019996717702';
    const urlWhatsApp = `https://wa.me/${55019996717702}?text=${encodeURIComponent(mensagem)}`;

    localStorage.removeItem('sacola');
    sacola = [];
    atualizarSacola();
    atualizarContadorSacola();

    setTimeout(() => {
      window.location.href = urlWhatsApp;
    }, 300);
  });

}
  // ✨ Scroll animation
  document.addEventListener("scroll", () => {
    document.querySelectorAll(".animate").forEach(el => {
      const pos = el.getBoundingClientRect();
      el.classList.toggle("visible", pos.top < window.innerHeight && pos.bottom >= 0);
    });
  });
});
