const http = require("node:http");
const fs = require("node:fs");

const porta = process.env.BIBLIOTECA_PORT || 3000;

function enviarArquivo(resposta, arquivo, tipo, status = 200) {
    const conteudo = fs.readFileSync(__dirname + "/" + arquivo);
    resposta.writeHead(status, { "Content-Type": tipo });
    resposta.end(conteudo);
}

function carregarLeitores() {
    const texto = fs.readFileSync(
        __dirname + "/dados/leitores.json",
        "utf-8"
    );
    return JSON.parse(texto);
}

function autenticar(codigo, senha) {
    const leitores = carregarLeitores();

    for (let i = 0; i < leitores.length; i++) {
        const leitor = leitores[i];

        if (leitor.codigo === codigo && leitor.senha === senha) {
            return leitor;
        }
    }

    return null;
}

function escaparHTML(valor) {
    return String(valor)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;");
}

function formatarData(data) {
    if (!data) {
        return "Pendente";
    }

    const partes = data.split("-");
    return partes[2] + "/" + partes[1] + "/" + partes[0];
}

function gerarBiblioteca(leitor) {
    let linhas = "";
    let devolucoesPendentes = 0;
    let livrosDevolvidos = 0;

    for (let i = 0; i < leitor.emprestimos.length; i++) {
        const emprestimo = leitor.emprestimos[i];
        const livro = emprestimo.livro;
        const pendente = emprestimo.devolvidoEm === null;

        if (pendente) {
            devolucoesPendentes++;
        } else {
            livrosDevolvidos++;
        }

        const classe = pendente ? "alerta" : "ok";
        const devolucao = pendente
            ? "Pendente"
            : formatarData(emprestimo.devolvidoEm);

        linhas += `
            <tr>
                <td class="celula-capa">
                    <img
                        class="capa-livro"
                        src="${escaparHTML(livro.imagemUrl)}"
                        alt="Capa do livro ${escaparHTML(livro.titulo)}"
                        loading="lazy"
                    >
                </td>
                <td>${escaparHTML(livro.titulo)}</td>
                <td>${escaparHTML(livro.autor)}</td>
                <td>${formatarData(emprestimo.emprestadoEm)}</td>
                <td>${formatarData(emprestimo.devolverAte)}</td>
                <td class="${classe}">${devolucao}</td>
            </tr>`;
    }

    if (leitor.emprestimos.length === 0) {
        linhas = `
            <tr>
                <td class="vazio" colspan="6">Nenhum empréstimo encontrado.</td>
            </tr>`;
    }

    let html = fs.readFileSync(
        __dirname + "/paginas/biblioteca.html",
        "utf-8"
    );

    html = html.replace("{{NOME}}", () => escaparHTML(leitor.nome));
    html = html.replace("{{CODIGO}}", () => escaparHTML(leitor.codigo));
    html = html.replace("{{TURMA}}", () => escaparHTML(leitor.turma));
    html = html.replace("{{TOTAL}}", leitor.emprestimos.length);
    html = html.replace("{{PENDENTES}}", devolucoesPendentes);
    html = html.replace("{{DEVOLVIDOS}}", livrosDevolvidos);
    html = html.replace("{{EMPRESTIMOS}}", () => linhas);

    return html;
}

function processarLogin(requisicao, resposta) {
    let dados = "";

    requisicao.setEncoding("utf8");

    requisicao.on("data", function (parte) {
        dados += parte;
    });

    requisicao.on("end", function () {
        try {
            const formulario = new URLSearchParams(dados);
            const codigo = (formulario.get("codigo") || "").trim();
            const senha = formulario.get("senha") || "";
            const leitor = autenticar(codigo, senha);

            resposta.setHeader("Cache-Control", "no-store");

            if (leitor === null) {
                console.log("Acesso negado para o código: " + codigo);
                enviarArquivo(
                    resposta,
                    "paginas/erro.html",
                    "text/html; charset=utf-8",
                    401
                );
            } else {
                console.log("Acesso autorizado: " + leitor.codigo);
                const html = gerarBiblioteca(leitor);

                resposta.writeHead(200, {
                    "Content-Type": "text/html; charset=utf-8"
                });
                resposta.end(html);
            }
        } catch (erro) {
            console.error(erro.message);
            resposta.writeHead(500, {
                "Content-Type": "text/plain; charset=utf-8"
            });
            resposta.end("Erro interno do servidor");
        }
    });
}

const servidor = http.createServer(function (requisicao, resposta) {
    if (requisicao.method === "GET") {
        if (requisicao.url === "/" || requisicao.url === "/index.html") {
            enviarArquivo(resposta, "index.html", "text/html; charset=utf-8");
            return;
        } else if (requisicao.url === "/estilo.css") {
            enviarArquivo(resposta, "estilo.css", "text/css; charset=utf-8");
            return;
        } else if (requisicao.url === "/app.js") {
            enviarArquivo(
                resposta,
                "app.js",
                "text/javascript; charset=utf-8"
            );
            return;
        }
    } else if (requisicao.method === "POST" && requisicao.url === "/login") {
        processarLogin(requisicao, resposta);
        return;
    }

    resposta.writeHead(404, {
        "Content-Type": "text/plain; charset=utf-8"
    });
    resposta.end("Página não encontrada");
});

servidor.listen(porta, "0.0.0.0");
console.log("Biblioteca iniciada em http://localhost:" + porta);
