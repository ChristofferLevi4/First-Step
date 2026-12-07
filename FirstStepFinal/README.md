# FIRST STEP
Landing page educacional (HTML5, CSS3, JavaScript e GSAP 3.12 via CDN), com seção de acesso por QR Code.

## Como executar

Use um servidor local (recomendado para simular a publicação) ou abra `index.html` diretamente no navegador. As fontes e o GSAP são carregados por CDN e precisam de internet.


## Estrutura
- `index.html`: páginas e seções
- `css/style.css`: variáveis, componentes e responsividade (organizado por seção, com comentários)
- `js/main.js`: todo o JavaScript (navegação, abas, filtros, formulário e animações GSAP)
- `assets/images/`: fotos dos cards e QR Code original (`qr-code-first-step.webp`)

## Acesso pelo celular (QR Code)

A landing page possui uma seção "Acesse pelo celular" antes do rodapé. Ela utiliza a imagem original fornecida, sem redesenhar ou alterar os módulos do código.

O QR Code contém o endereço `https://qr.codes/6jDZ1x`. Antes da apresentação, escaneie-o com um celular e confirme que o redirecionamento termina no endereço público atual do FIRST STEP. O destino final do redirecionamento não pôde ser confirmado durante esta auditoria; por isso, não foi adicionado um botão de cópia com um endereço público presumido.

## Observações
O formulário é demonstrativo: valida os campos e mostra uma mensagem, sem enviar dados.
Carga horária, certificados e vagas dos cursos e plataformas mudam; confirme nos sites oficiais.

## Como publicar no GitHub Pages
1. Crie um repositório público no GitHub (ex.: `first-step`).
2. Na página do repositório, clique em **Add file > Upload files** e arraste o **conteúdo** desta pasta (index.html, css, js, assets), não a pasta em si. O `index.html` precisa ficar na raiz do repositório.
3. Clique em **Commit changes**.
4. Vá em **Settings > Pages**, em *Build and deployment* escolha **Deploy from a branch**, branch **main** e pasta **/ (root)**, e salve.
5. Aguarde 1 a 3 minutos. O endereço será `https://SEU-USUARIO.github.io/first-step/`.

Pelo terminal (Git instalado):
```
git init
git add .
git commit -m "FIRST STEP"
git branch -M main
git remote add origin https://github.com/SEU-USUARIO/first-step.git
git push -u origin main
```
Se o push for recusado por autenticação, use um Personal Access Token (Settings > Developer settings) no lugar da senha, ou o GitHub Desktop.
