# FlaStore Controle

**Site publicado:** https://trabalhoviniciuslabiv-flastore.onrender.com

Para entrar:

- E-mail: `adm@teste.com`
- Senha: `teste`

O site usa o plano gratuito do Render, que desliga a aplicação quando ninguém acessa. Por isso, o primeiro acesso pode levar até um minuto para abrir.

## Integrantes

- Leonardo Wayner
- Lucas Lessa

## Descrição

Sistema de controle de estoque de uma loja fictícia de artigos rubro-negros, feito com Java, Spring Boot e Thymeleaf. Os dados ficam em um banco PostgreSQL e continuam salvos quando o servidor reinicia.

O sistema tem:

- **Login:** o usuário fica no banco, com a senha guardada criptografada (BCrypt). Todas as páginas, menos o login, exigem estar logado.
- **Dashboard:** total de produtos, quantos estão disponíveis, quantos estão esgotados e quais são.
- **Produtos:** listagem com busca, cadastro, detalhes, edição e exclusão.
- **Fornecedores:** listagem e cadastro.
- **Entradas:** registra a mercadoria recebida de um fornecedor, com quantidade e custo unitário, e aumenta o estoque.
- **Saídas:** registra venda, perda ou uso interno e diminui o estoque.

Um menu lateral dá acesso a todas as telas.

## Tecnologias

Java 17, Spring Boot 3.5.16 (Web, Thymeleaf, Validation e Data JPA), PostgreSQL, Flyway, BCrypt (spring-security-crypto), HTML, CSS, JavaScript, Maven e Docker. O site está publicado no Render, com o banco no Neon.

## Regras do estoque

- O produto novo começa com estoque zero. O estoque só muda por entradas e saídas; editar o produto não altera o estoque.
- A saída não pode ser maior que o estoque atual.
- Cada entrada e saída grava o histórico e atualiza o estoque na mesma transação. O produto fica travado durante a operação, para que duas movimentações ao mesmo tempo não se atrapalhem.
- Cada movimentação guarda o usuário que a registrou.
- Situação do produto: estoque zero = esgotado; de 1 a 5 = baixo estoque; acima de 5 = disponível.
- Produto sem movimentação é apagado do banco. Produto com movimentação é marcado como excluído: some das telas, mas o histórico de entradas e saídas continua.
- O código do produto não pode se repetir. O preço mínimo é R$ 1,00.
- O CNPJ do fornecedor é opcional; se for informado, deve ter 14 números e não pode se repetir.

Os campos são validados no servidor e os erros aparecem no próprio formulário.

## Como executar no computador

É preciso ter um JDK 17 ou superior, com `JAVA_HOME` apontando para a pasta do JDK, e um banco PostgreSQL. A primeira execução precisa de internet para baixar as dependências. O Maven Wrapper está incluído, então não é preciso instalar o Maven.

Por padrão, a aplicação se conecta ao banco `flastore` em `localhost:5432`, com usuário `postgres` e senha `postgres`. Basta criar esse banco vazio: ao iniciar, o Flyway cria as tabelas e os dados de demonstração sozinho.

No PowerShell, dentro da pasta do projeto:

```powershell
.\mvnw.cmd spring-boot:run
```

No Linux/macOS:

```sh
sh mvnw spring-boot:run
```

Para usar outro banco, como o Neon, defina estas variáveis antes de rodar:

```powershell
$env:DB_URL = "jdbc:postgresql://SERVIDOR/BANCO?sslmode=require"
$env:DB_USER = "usuario"
$env:DB_PASSWORD = "senha"
.\mvnw.cmd spring-boot:run
```

Abra **http://localhost:8080** no navegador e entre com o e-mail e a senha do início deste arquivo. Encerre o servidor com `Ctrl+C`.

Para gerar e executar o JAR:

```powershell
.\mvnw.cmd clean package
java -jar target/flastore-1.0.0.jar
```

## Publicação

O `Dockerfile` compila o projeto com Maven e gera uma imagem que tem apenas o Java e o `.jar`. O Render monta essa imagem a partir deste repositório e informa à aplicação a porta, pela variável `PORT`, e o banco Neon, pelas variáveis `DB_URL`, `DB_USER` e `DB_PASSWORD`.

## Principais rotas

| Método | Rota | Função |
| --- | --- | --- |
| GET | `/login` | Tela de entrada |
| POST | `/login` | Confere o e-mail e a senha no banco |
| POST | `/sair` | Encerra a sessão |
| GET | `/` | Dashboard |
| GET | `/produtos` | Lista os produtos |
| GET | `/produtos/novo` | Formulário de cadastro |
| POST | `/produtos` | Cadastra o produto |
| GET | `/produtos/{id}` | Detalhes e formulário de edição |
| POST | `/produtos/{id}/editar` | Atualiza o produto |
| POST | `/produtos/{id}/excluir` | Exclui o produto |
| GET | `/fornecedores` | Lista os fornecedores e mostra o formulário de cadastro |
| POST | `/fornecedores` | Cadastra o fornecedor |
| GET | `/entradas` | Histórico de entradas e formulário |
| POST | `/entradas` | Registra uma entrada |
| GET | `/saidas` | Histórico de saídas e formulário |
| POST | `/saidas` | Registra uma saída |

Se o produto não existir, a aplicação volta para a lista e mostra a mensagem "Produto não encontrado."

## Banco de dados

Tabelas: `categorias`, `fornecedores`, `usuarios`, `produtos`, `entradas`, `itens_entrada`, `saidas` e `itens_saida`.

O Flyway cria e altera as tabelas com os scripts de `src/main/resources/db/migration` (V1 a V5), na ordem, e anota no banco quais já rodaram. O Hibernate só confere se as tabelas batem com as classes Java (`ddl-auto=validate`); ele não altera o banco. Os scripts também inserem categorias, fornecedores, o usuário administrador e produtos de exemplo.

O modelo completo também está em `database/ddl.sql`. O guia `database/GUIA_CRUD_E_PERSISTENCIA.md` explica, passo a passo, o caminho entre a tela, o Java e o banco.

## Estrutura

```text
src/main/java/br/com/flastore/
  FlaStoreApplication.java
  config/WebConfig.java      # Exige login em todas as páginas
  controller/                # Login, Produto, Fornecedor e Estoque (entradas e saídas)
  service/                   # Regras de negócio
  repository/                # Acesso ao banco com Spring Data JPA
  model/                     # Entidades salvas no banco
  form/                      # Dados dos formulários de entrada e saída
src/main/resources/
  application.properties
  db/migration/              # Scripts do Flyway
  templates/                 # Telas em Thymeleaf
  templates/fragments/       # Menu lateral usado em todas as telas
  static/                    # CSS, JavaScript e imagens
database/                    # ddl.sql e guia de CRUD e persistência
docs/                        # Guia dos slides da apresentação
Dockerfile                   # Imagem usada no Render
index.html, styles.css, script.js, assets/   # Página "Glórias do Flamengo", separada da aplicação
pom.xml, mvnw, mvnw.cmd, .mvn/wrapper/
```

## Roteiro para testar

1. Entre no site e confira o dashboard.
2. Em **Fornecedores**, cadastre um fornecedor.
3. Em **Produtos**, cadastre um produto. Ele aparece com estoque zero.
4. Em **Entradas**, registre 10 unidades desse produto e confira o estoque na lista.
5. Em **Saídas**, tente tirar 11 unidades: o sistema recusa. Depois tire 10.
6. Volte ao dashboard: o produto aparece como esgotado.
7. Exclua o produto. Ele some da lista, mas as movimentações continuam no histórico.
8. Saia pelo botão **Sair**.

O site publicado usa um banco só, compartilhado: o que for cadastrado nele continua salvo para os próximos acessos.
