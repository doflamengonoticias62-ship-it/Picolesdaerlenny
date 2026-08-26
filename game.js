/* =================================================================
   SORVETES DA ERLENY — SCRIPT PRINCIPAL
   Organização deste arquivo:
   1. Configurações (número do WhatsApp)
   2. Menu mobile
   3. Rolagem suave
   4. Animação ao aparecer na tela (fade-in)
   5. Botões de pedido pelo WhatsApp (mensagem automática por produto)
   6. Modal da galeria (abrir/fechar foto ampliada)
   7. Botão "voltar ao topo"
   8. Ano atual no rodapé
================================================================= */


/* =================================================================
   1. CONFIGURAÇÕES
   Número do WhatsApp da loja: 55 83 98172-9020
   Formato usado no link: código do país (55) + DDD (83) + número,
   somente dígitos, sem espaços, traços ou parênteses.
================================================================= */
const NUMERO_WHATSAPP = "5583981729020";


/* Espera o HTML inteiro carregar antes de rodar o script */
document.addEventListener("DOMContentLoaded", () => {

  /* =================================================================
     2. MENU MOBILE
  ================================================================= */
  const menuToggle = document.getElementById("menuToggle");
  const nav = document.getElementById("nav");

  if (menuToggle && nav) {
    menuToggle.addEventListener("click", () => {
      menuToggle.classList.toggle("ativo");
      nav.classList.toggle("aberto");
    });

    // Fecha o menu automaticamente ao clicar em algum link (celular)
    nav.querySelectorAll(".nav__link").forEach((link) => {
      link.addEventListener("click", () => {
        menuToggle.classList.remove("ativo");
        nav.classList.remove("aberto");
      });
    });
  }


  /* =================================================================
     3. ROLAGEM SUAVE
     (o CSS já faz "scroll-behavior: smooth", isso aqui é um reforço
     para navegadores mais antigos e garante o comportamento no botão
     "Ver produtos" e nos links do menu)
  ================================================================= */
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (evento) => {
      const destinoId = link.getAttribute("href");
      if (destinoId.length > 1) {
        const destino = document.querySelector(destinoId);
        if (destino) {
          evento.preventDefault();
          destino.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }
    });
  });


  /* =================================================================
     4. ANIMAÇÃO AO APARECER NA TELA
     Usa IntersectionObserver para adicionar a classe "visivel"
     em elementos com a classe "fade-in" quando entram na tela.
  ================================================================= */
  const elementosAnimados = document.querySelectorAll(".fade-in");

  if ("IntersectionObserver" in window) {
    const observador = new IntersectionObserver(
      (entradas) => {
        entradas.forEach((entrada) => {
          if (entrada.isIntersecting) {
            entrada.target.classList.add("visivel");
            observador.unobserve(entrada.target); // anima só uma vez
          }
        });
      },
      { threshold: 0.15 }
    );

    elementosAnimados.forEach((elemento) => observador.observe(elemento));
  } else {
    // Navegador muito antigo sem suporte: mostra tudo direto
    elementosAnimados.forEach((elemento) => elemento.classList.add("visivel"));
  }


  /* =================================================================
     5. ABRIR O WHATSAPP (função genérica usada em vários lugares)
  ================================================================= */
  function abrirWhatsApp(mensagem) {
    const link = `https://wa.me/${NUMERO_WHATSAPP}?text=${encodeURIComponent(mensagem)}`;
    window.open(link, "_blank");
  }

  // Botões que abrem o WhatsApp sem produto definido (contato, botão flutuante)
  document.querySelectorAll(".btn--pedir-generico").forEach((botao) => {
    botao.addEventListener("click", () => {
      abrirWhatsApp("Olá! Vim pelo site da Sorvetes da Erleny e gostaria de fazer um pedido.");
    });
  });

  function formatarPreco(valor) {
    return "R$ " + valor.toFixed(2).replace(".", ",");
  }


  /* =================================================================
     5.1 CARRINHO DE PEDIDO (quantidade + mistura de produtos)
     Cada produto tem um seletor de quantidade (.quantidade). Ao
     clicar em + ou −, o script:
     - atualiza o número mostrado no card
     - atualiza o subtotal daquele card
     - recalcula o resumo do pedido (lista + total) automaticamente
     - habilita/desabilita o botão de finalizar pelo WhatsApp
  ================================================================= */
  const seletoresQuantidade = document.querySelectorAll(".quantidade");

  // Guarda a quantidade de cada produto em memória, usando o
  // data-produto-id de cada seletor como chave (ex: "roscao": 0)
  const carrinho = {};
  seletoresQuantidade.forEach((seletor) => {
    carrinho[seletor.dataset.produtoId] = 0;
  });

  const pedidoLista = document.getElementById("pedidoLista");
  const pedidoVazio = document.getElementById("pedidoVazio");
  const pedidoTotal = document.getElementById("pedidoTotal");
  const botaoPedido = document.getElementById("botaoPedido");

  // Recalcula e redesenha o resumo do pedido com base no objeto "carrinho"
  function atualizarResumoPedido() {
    let total = 0;
    let algumItemEscolhido = false;

    // Limpa a lista atual para redesenhar do zero
    pedidoLista.innerHTML = "";

    seletoresQuantidade.forEach((seletor) => {
      const id = seletor.dataset.produtoId;
      const quantidade = carrinho[id];

      if (quantidade > 0) {
        algumItemEscolhido = true;

        const nome = seletor.dataset.nome;
        const preco = parseFloat(seletor.dataset.preco);
        const subtotal = preco * quantidade;
        total += subtotal;

        // Cria a linha do item na listinha do resumo
        const linha = document.createElement("li");
        linha.innerHTML = `
          <span class="pedido-resumo__item-nome">${quantidade}x ${nome}</span>
          <span class="pedido-resumo__item-preco">${formatarPreco(subtotal)}</span>
        `;
        pedidoLista.appendChild(linha);
      }
    });

    // Se nada foi escolhido, mostra a mensagem de "carrinho vazio"
    if (!algumItemEscolhido) {
      pedidoLista.appendChild(pedidoVazio);
    }

    pedidoTotal.textContent = formatarPreco(total);
    botaoPedido.disabled = !algumItemEscolhido;
  }

  // Atualiza a quantidade de UM produto específico (soma ou subtrai 1)
  function alterarQuantidade(seletor, diferenca) {
    const id = seletor.dataset.produtoId;
    let novaQuantidade = carrinho[id] + diferenca;

    // Não deixa a quantidade ficar negativa
    if (novaQuantidade < 0) novaQuantidade = 0;

    carrinho[id] = novaQuantidade;

    // Atualiza o número mostrado dentro do card
    seletor.querySelector(".quantidade__valor").textContent = novaQuantidade;

    // Atualiza o card visualmente (subtotal + destaque de selecionado)
    const card = seletor.closest(".card-produto");
    const preco = parseFloat(seletor.dataset.preco);
    const subtotalSpan = card.querySelector(".card-produto__subtotal");

    if (novaQuantidade > 0) {
      subtotalSpan.hidden = false;
      subtotalSpan.textContent = formatarPreco(preco * novaQuantidade);
      card.classList.add("card-produto--selecionado");
    } else {
      subtotalSpan.hidden = true;
      card.classList.remove("card-produto--selecionado");
    }

    atualizarResumoPedido();
  }

  // Liga os botões de + e − de cada seletor de quantidade
  seletoresQuantidade.forEach((seletor) => {
    const botaoMenos = seletor.querySelector(".quantidade__btn--menos");
    const botaoMais = seletor.querySelector(".quantidade__btn--mais");

    botaoMenos.addEventListener("click", () => alterarQuantidade(seletor, -1));
    botaoMais.addEventListener("click", () => alterarQuantidade(seletor, 1));
  });

  // Monta a mensagem final e abre o WhatsApp com todos os itens escolhidos
  if (botaoPedido) {
    botaoPedido.addEventListener("click", () => {
      let total = 0;
      const linhasPedido = [];

      seletoresQuantidade.forEach((seletor) => {
        const id = seletor.dataset.produtoId;
        const quantidade = carrinho[id];

        if (quantidade > 0) {
          const nome = seletor.dataset.nome;
          const preco = parseFloat(seletor.dataset.preco);
          total += preco * quantidade;
          linhasPedido.push(`- ${quantidade}x ${nome}`);
        }
      });

      if (linhasPedido.length === 0) return; // segurança extra

      const mensagem =
        "Olá! Vim pelo site da Sorvetes da Erleny e gostaria de pedir:\n" +
        linhasPedido.join("\n") +
        `\n\nTotal: ${formatarPreco(total)}`;

      abrirWhatsApp(mensagem);
    });
  }


  /* =================================================================
     6. MODAL DA GALERIA
     Ao clicar em uma foto da galeria, abre a mesma imagem ampliada
     em uma janela (modal) por cima do site.
  ================================================================= */
  const modal = document.getElementById("modalGaleria");
  const modalImagem = document.getElementById("modalImagem");
  const modalFechar = document.getElementById("modalFechar");
  const itensGaleria = document.querySelectorAll(".galeria__item");

  function abrirModal(caminhoImagem, textoAlt) {
    if (!modal || !modalImagem) return;
    modalImagem.src = caminhoImagem;
    modalImagem.alt = textoAlt || "Foto ampliada";
    modal.classList.add("modal--aberto");
    document.body.style.overflow = "hidden"; // trava a rolagem do fundo
  }

  function fecharModal() {
    if (!modal) return;
    modal.classList.remove("modal--aberto");
    document.body.style.overflow = ""; // libera a rolagem novamente
  }

  itensGaleria.forEach((item) => {
    item.addEventListener("click", () => {
      const caminhoImagem = item.dataset.img;
      const imgInterna = item.querySelector("img");
      abrirModal(caminhoImagem, imgInterna ? imgInterna.alt : "");
    });
  });

  if (modalFechar) {
    modalFechar.addEventListener("click", fecharModal);
  }

  if (modal) {
    // Fecha o modal ao clicar fora da imagem (no fundo escuro)
    modal.addEventListener("click", (evento) => {
      if (evento.target === modal) {
        fecharModal();
      }
    });
  }

  // Fecha o modal ao pressionar a tecla ESC
  document.addEventListener("keydown", (evento) => {
    if (evento.key === "Escape") {
      fecharModal();
    }
  });


  /* =================================================================
     7. BOTÃO "VOLTAR AO TOPO"
  ================================================================= */
  const botaoTopo = document.getElementById("botaoTopo");

  if (botaoTopo) {
    window.addEventListener("scroll", () => {
      if (window.scrollY > 400) {
        botaoTopo.style.display = "flex";
      } else {
        botaoTopo.style.display = "none";
      }
    });

    botaoTopo.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }


  /* =================================================================
     8. ANO ATUAL NO RODAPÉ
  ================================================================= */
  const spanAno = document.getElementById("anoAtual");
  if (spanAno) {
    spanAno.textContent = new Date().getFullYear();
  }

});
