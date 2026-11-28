/*
  Configuração da página: TROQUE AQUI, num lugar só.
  - Os links de checkout precisam começar com https:// para valer.
    Enquanto tiverem o marcador [INSERIR ...], o botão mostra o aviso em vez de levar ao checkout.
  - PIXEL_META: o número do pixel do Meta (é público). Vazio = o pixel não carrega.
    Regra do dono: sem aviso de cookies, então o pixel dispara direto quando o número existir.
  - Política de privacidade e Termos de uso: o link de cada página. Vazio = aparece só o texto.
  - DEPOIMENTOS: começa VAZIA. Lista vazia = a seção de depoimentos não existe na página.
    Com 1 ou mais itens, ela aparece sozinha entre "Veja funcionando" e "O que você recebe".
    Só depoimento REAL, com autorização da pessoa. Formato de cada item:
      { nome: "Primeiro nome", cidade: "Cidade", app: "Uber", frase: "O que a pessoa disse", print: "depoimentos/nome.webp" }
    "print" é opcional: deixe "" ou apague a linha. A imagem vai na pasta depoimentos/ desta página.
  - DEPOIMENTOS_TITULO: provisório; o dono aprova o texto final quando os depoimentos chegarem.
*/
window.PAGINA_CONFIG = {
  CHECKOUT_BASICO: "https://pay.kiwify.com.br/flLDT0O",
  CHECKOUT_COMPLETO: "https://pay.kiwify.com.br/sBCvmho",
  PIXEL_META: "1180213404547609",
  POLITICA_PRIVACIDADE: "",
  TERMOS_DE_USO: "",
  MARCA_PAGINA: "pv-planilha-do-motorista",
  REPASSAR: ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "fbclid", "gclid", "src", "sck"],
  DIAS_ORIGEM: 30,
  DEPOIMENTOS_TITULO: "O que dizem os primeiros que testaram",
  DEPOIMENTOS_NOTA: "Recebeu a planilha para testar antes do lançamento.",
  DEPOIMENTOS: []
};
