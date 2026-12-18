const formulario = document.querySelector("form");
const mensagem = document.querySelector("#mensagem");

if (formulario && mensagem) {
    formulario.addEventListener("submit", function () {
        mensagem.textContent = "Consultando os empréstimos...";
    });
}
