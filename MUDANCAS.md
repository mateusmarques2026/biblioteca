# Mudanças do projeto Biblioteca

Este arquivo registra o que foi criado e alterado no exemplo da biblioteca.
O projeto reutiliza a estrutura e o estilo visual do exemplo
`portal-academico`.

## Funcionalidades adicionadas

- Login utilizando o código do leitor e a senha.
- Leitura dos dados dos leitores a partir de um arquivo JSON.
- Exibição do nome, código e turma do leitor autenticado.
- Listagem dos livros relacionados a cada leitor.
- Exibição da capa, título e autor de cada livro.
- Exibição das datas de empréstimo, prazo e devolução.
- Cálculo da quantidade de devoluções pendentes.
- Cálculo da quantidade de livros devolvidos.
- Página de acesso negado para credenciais inválidas.
- Layout responsivo baseado no exemplo do portal acadêmico.

## Arquivos criados

```text
biblioteca/
├── app.js
├── estilo.css
├── index.html
├── servidor.js
├── MUDANCAS.md
├── dados/
│   └── leitores.json
└── paginas/
    ├── biblioteca.html
    └── erro.html
```

## Dados dos leitores

O arquivo `dados/leitores.json` armazena:

- código do leitor;
- senha;
- nome;
- turma;
- empréstimos;
- informações dos livros;
- URL da imagem da capa;
- data do empréstimo;
- prazo de devolução;
- data da devolução.

Exemplo:

```json
{
    "codigo": "LEITOR001",
    "senha": "biblioteca-demo-1",
    "nome": "Leitor de demonstração 1",
    "turma": "Turma de demonstração"
}
```

## Credenciais para teste

| Código | Senha |
| --- | --- |
| `LEITOR001` | `biblioteca-demo-1` |
| `LEITOR002` | `biblioteca-demo-2` |
| `LEITOR003` | `biblioteca-demo-3` |

## Autenticação

O servidor verifica se o código e a senha informados pertencem ao mesmo
leitor:

```js
if (leitor.codigo === codigo && leitor.senha === senha) {
    return leitor;
}
```

Se as credenciais estiverem corretas, o servidor gera a página com os dados
da biblioteca. Caso contrário, retorna a página de acesso negado com o status
HTTP `401`.

## Capas dos livros

As URLs das capas são armazenadas no campo `imagemUrl`:

```json
"imagemUrl": "https://covers.openlibrary.org/b/isbn/9780451524935-L.jpg"
```

## Como executar

Entre na pasta do projeto:

```powershell
cd biblioteca
```

Inicie o servidor:

```powershell
node servidor.js
```

Depois, acesse:

```text
http://localhost:3000
```

> As senhas estão sem criptografia porque este é um exemplo didático. Em um
> sistema real, elas devem ser armazenadas utilizando hash seguro.
