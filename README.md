# JR Motos Grau — site

Site estático (HTML + CSS + JavaScript puro, sem frameworks e sem passo de
build) para a loja JR Motos Grau. Foi escolhido HTML/CSS/JS puro em vez de
React/Vite porque não exige instalar nada: basta abrir os arquivos para
rodar, o que facilita a manutenção para quem está começando.

## Estrutura de pastas

```
jr-motos-grau/
├── index.html              página inicial
├── catalogo.html            catálogo com busca, filtro e ordenação
├── contato.html              WhatsApp, Instagram, endereço e Maps
├── css/
│   └── style.css            toda a estilização do site
├── js/
│   ├── produtos.js           dados dos produtos (edite aqui para cadastrar/alterar peças)
│   └── app.js                 lógica: menu mobile, busca, filtro, ordenação, links de WhatsApp
└── assets/
    └── images/
        └── products/          fotos dos produtos (nomeie pelo SKU, veja LEIA-ME.txt)
```

## Como rodar localmente

Não há dependências para instalar. Duas formas de abrir:

1. **Mais simples:** dê duplo clique em `index.html` para abrir no navegador.
2. **Recomendado no VS Code:** instale a extensão "Live Server", clique com o
   botão direito em `index.html` e escolha "Open with Live Server" — assim o
   site recarrega sozinho a cada alteração.

## Como trocar as fotos dos produtos

Veja `assets/images/products/LEIA-ME.txt`. Resumo: coloque a foto na pasta
nomeada pelo SKU (ex.: `PED001.jpg`) e preencha o campo `imagem` do produto
correspondente em `js/produtos.js`. Enquanto o campo `imagem` estiver vazio
(`""`), o site mostra "Foto em atualização" no lugar da foto — isso é
proposital, para nunca passar uma foto de exemplo como se fosse real.

## Como atualizar preços e cadastrar novos produtos

Tudo fica em `js/produtos.js`, em um único array `PRODUTOS`. Cada produto é
um objeto com os campos explicados nos comentários do topo do arquivo
(SKU, nome, categoria, preço, custo, estoque, compatibilidade etc.).

- Para **mudar um preço**: altere o campo `precoVenda` do produto.
- Para **cadastrar um produto novo**: copie um bloco `{ ... }` existente,
  cole no final do array (antes do `]` final) e preencha os campos.
- Para **publicar ou esconder** um produto do catálogo público: mude
  `statusPublicacao` para `"publicado"` ou `"oculto"`.
- Para **marcar a compatibilidade como confirmada** (removendo o aviso
  amarelo): mude `statusCompatibilidade` para `"confirmada"`.

Nenhuma outra parte do código precisa ser tocada para isso.

## Área administrativa — limitação importante

Este é um site estático, sem servidor, banco de dados ou login. Por isso
**não existe uma área administrativa com autenticação real** nesta primeira
versão — implementar uma "tela de login" aqui seria apenas visual, sem
proteger os dados de verdade, o que poderia passar uma falsa sensação de
segurança.

A alternativa simples adotada foi: toda a edição de produtos é feita
diretamente no arquivo `js/produtos.js` (por você, no computador, com o VS
Code), como descrito acima. Os dados **não ficam sincronizados entre
dispositivos automaticamente** — cada alteração precisa ser salva no arquivo
e publicada novamente (próxima seção).

Se no futuro você quiser uma área administrativa de verdade (com login,
upload de fotos pela própria tela e sincronização entre dispositivos), isso
exige acrescentar um backend com banco de dados — é um projeto à parte, posso
ajudar quando quiser seguir por esse caminho.

## Como publicar o site gratuitamente

### Opção 1 — Netlify (arrastar e soltar, mais simples)
1. Acesse https://app.netlify.com/drop
2. Arraste a pasta `jr-motos-grau` inteira para a página.
3. O Netlify gera um link público em poucos segundos.

### Opção 2 — GitHub Pages
1. Crie um repositório no GitHub e envie todos os arquivos desta pasta
   (`git init`, `git add .`, `git commit -m "site JR Motos Grau"`,
   depois `git push` para o repositório).
2. No repositório, vá em **Settings → Pages**.
3. Em "Source", selecione a branch principal (`main`) e a pasta raiz (`/`).
4. Salve — o GitHub mostra o link público do site em alguns minutos.

Nenhuma das duas opções promete posição no Google; isso depende de tempo,
conteúdo e de outros fatores fora do controle do próprio site.

## Observações

- Todos os preços no catálogo são provisórios, como combinado — o site não
  apresenta nenhum valor como cotação garantida.
- Os botões de WhatsApp apenas abrem uma conversa com a mensagem pronta;
  nenhum deles afirma que o pedido foi feito ou que a peça está reservada.
- Não há depoimentos, avaliações ou horário de funcionamento inventados —
  apenas as informações que você forneceu.
