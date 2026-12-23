# Itens de revisão

Pendências de checagem das notas. Cada item indica o artigo, o arquivo e as linhas afetadas.

Em 2026-12-04, as notas com seção neste arquivo foram reescritas do zero, citando só fontes que abriram na checagem. Os itens 1 a 45 eram da versão anterior e saíram com ela. A numeração continua a partir do 46.

Fontes usadas: acesso aberto (Crossref, PubMed, OpenAlex, DNB, Open Library, páginas dos autores e das instituições, APIs oficiais). Quando nada oficial abriu, a nota cita uma cópia em site de terceiro, e um item abaixo pede a troca. Sci-Hub e similares não foram usados.

## Testes de Mutação

Arquivo: `docs/notes/testes_mutacao.mdx`

### Fatos sem checagem na fonte original

46. **Hipótese do programador competente e efeito de acoplamento propostos por DeMillo, Lipton e Sayward em 1978.** Sustentado só pelo levantamento de Jia e Harman (2011), aberto no texto completo, que atribui as duas hipóteses ao artigo de 1978 e cita a definição do efeito de acoplamento. O artigo original (_Computer_, 11(4), 34-41) não abriu: a página do IEEE Xplore volta vazia para acesso automatizado. Abrir o artigo no navegador e conferir as duas definições. Decidir se ele volta às Referências com o DOI `10.1109/C-M.1978.218136`.
   - Corpo: linha 41
   - Timeline: linha 76
   - Mapa mental: linhas 162, 164 e 165
   - Nota de rodapé `[^2]`: linha 261

47. **Offutt e colegas (1996) e os cinco operadores suficientes.** Sustentado só pelo levantamento de Jia e Harman (2011), que cita o artigo da _ACM TOSEM_, 5(2), 99-118, e lista os cinco operadores (ABS, UOI, LCR, AOR e ROR). O PDF da ACM respondeu 403. Abrir o artigo no navegador e conferir o método (retirar operadores por grupo) e o conjunto final. Decidir se ele volta às Referências com o DOI `10.1145/227607.227610`.
   - Corpo: linha 43
   - Timeline: linha 77
   - Mapa mental: linha 171
   - Nota de rodapé `[^2]`: linha 261

## Independência de Teste

Arquivo: `docs/notes/independencia_teste_afastamento.mdx`

### Fatos sem checagem na fonte original

51. **Tom Stafford: ao reler o próprio texto, o cérebro se concentra no sentido e o que você já sabe preenche as lacunas; a saída é imprimir ou trocar a fonte.** Sustentado só pela Mental Floss (Jake Rossen, 2020), que relata a explicação de Stafford a partir de uma reportagem da _Wired_ de Nick Stockton. A página da _Wired_ (`wired.com/2014/08/wuwt-typos/`) não abriu para acesso automatizado, por isso ela não aparece nas Referências. Abrir a reportagem no navegador, conferir as duas afirmações e decidir se ela entra nas Referências no lugar da Mental Floss.
    - Corpo: linhas 22 e 130
    - Mapa mental: linha 141
    - Nota de rodapé `[^2]`: linha 235

### Dados bibliográficos e links

52. **Link de Nickerson (1998) aponta para o registro do Crossref, não para o artigo.** A definição de viés de confirmação vem do resumo depositado pela editora, lido em `api.crossref.org/works/10.1037/1089-2680.2.2.175`. O DOI redireciona para a Sage, que respondeu 403, e a página da APA PsycNet voltou vazia para acesso automatizado. Abrir o DOI no navegador e decidir se ele substitui o link da API.
    - Corpo: linha 28
    - Timeline: linha 98
    - Mapa mental: linha 144
    - Referência: linhas 193 e 195
    - Nota de rodapé `[^3]`: linha 237

53. **Myers é citado por uma reprodução do capítulo 2 da terceira edição numa página de curso da Purdue University.** A definição de teste, o princípio de que o programador evita testar o próprio programa e a ressalva sobre a depuração foram conferidos ali. As páginas do capítulo na Wiley e na O'Reilly responderam 403, e o texto da edição de 1979 não foi aberto. Abrir o capítulo numa fonte da editora e decidir se o link da Purdue fica ou se o livro é citado sem link.
    - Corpo: linhas 30 e 89
    - Quote: linha 32
    - Timeline: linha 97
    - Referência: linhas 209 e 211
    - Nota de rodapé `[^5]`: linha 241

54. **Fagan (1976) é citado por uma cópia numa página de curso da Linköping University.** A frase sobre o moderador de um projeto sem relação foi conferida no texto dessa cópia, e volume, número e páginas vieram do Crossref. A cópia no site do autor (`mfagan.com/pdfs/ibmfagan.pdf`) devolveu uma página de erro, e o IEEE Xplore voltou vazio para acesso automatizado. Abrir o artigo no IEEE Xplore ou no site do autor e decidir se o link da Linköping fica.
    - Corpo: linha 91
    - Timeline: linha 96
    - Mapa mental: linha 157
    - Referência: linhas 225 e 227
    - Nota de rodapé `[^7]`: linha 245

## Índice das notas

Arquivo: `tests/notes-index.spec.ts`

59. **IDX-01 fora de sincronia.** O teste lista 9 notas em Teorias e 1 em Processos. O índice em `docs/notes/README.md` tem 15 em Teorias (linha 21) e 5 em Processos (linha 32). Faltam no teste `ia_agentica_testes`, `mcp_protocolo_contexto_modelo`, `evals_testes_metamorficos`, `red_teaming_ia`, `testes_baseados_propriedades` e `trofeu_testes_contrato` (Teorias) e `testes_em_producao`, `testes_guiados_observabilidade`, `engenharia_caos_continua` e `ambientes_efemeros` (Processos). Atualizar as duas listas do teste.
    - Lista `Teorias`: linha 7
    - Lista `Processos`: linha 18

## Flakiness e Efeito Nocebo

Arquivo: `docs/notes/flakiness_efeito_nocebo.mdx`

### Fatos sem checagem na fonte original

49. **Walter Kennedy cunhou o termo nocebo em 1961, como o oposto de placebo.** Sustentado só pela Wikipedia (_Nocebo_), que cita o artigo _The nocebo reaction_, _Medical World_, 95, 203-205. O texto do artigo não tem versão aberta. O registro do PubMed (PMID 13752532), lido pela API do NCBI, confirma só os dados bibliográficos (setembro de 1961), e a página do PubMed não abriu para acesso automatizado. Por isso o artigo saiu das Referências. Abrir o registro do PubMed no navegador e decidir se Kennedy (1961) volta às Referências com esses dados.
    - Corpo: linha 59
    - Timeline: linha 87
    - Mapa mental: linha 163
    - Referência: linha 226
    - Nota de rodapé `[^5]`: linha 266

### Dados bibliográficos e links

50. **Links do glossário ISTQB apontam para a API, não para a página do termo.** As definições de falso positivo e falso negativo vieram de `api.glossary.istqb.org/v1/terms/false-positive-result` e `.../false-negative-result`, que devolvem JSON. A página do termo (`glossary.istqb.org/en_US/term/false-positive-result`) só monta o conteúdo com JavaScript e voltou vazia para acesso automatizado. Abrir a página do termo no navegador e decidir se ela substitui os links da API.
    - Corpo: linha 30
    - Mapa mental: linha 160
    - Referência: linhas 218 e 220
    - Nota de rodapé `[^4]`: linha 264

## Cobra Effect e Lei de Goodhart

Arquivo: `docs/notes/efeito_cobra_lei_goodhart.mdx`

### Fatos sem checagem na fonte original

48. **Redação da frase de Goodhart (1975) no `Quote`: "Qualquer regularidade estatística observada tende a desmoronar assim que se faz pressão sobre ela para fins de controle".** Sustentada só pela Wikipedia (_Goodhart's law_), que cita o artigo de 1975. O texto impresso de _Papers in Monetary Economics_ não tem versão aberta. A transcrição da NPR em que o próprio Goodhart lê a frase e diz que ela foi um comentário de brincadeira (`npr.org/transcripts/669396192`) respondeu 403 e depois ficou sem resposta nesta rodada, por isso a frase sobre a piada saiu do texto. Abrir a transcrição no navegador, conferir a redação e decidir se ela entra nas Referências e se a piada volta ao texto.
   - Corpo: linha 26
   - Quote: linha 28
   - Mapa mental: linha 160
   - Nota de rodapé `[^7]`: linha 323

### Dados bibliográficos e links

60. **Strathern (1997) é citada por uma cópia em site de terceiro (`gwern.net`).** O trecho sobre a medida que vira meta foi conferido nessa cópia. O link da editora (Cambridge University Press, _European Review_, 5(3), 305-321) não abriu na checagem. Abrir o artigo no site da editora e decidir se o link da cópia é trocado pelo DOI.
    - Corpo: linha 32
    - Referência: linhas 247 e 249
    - Nota de rodapé `[^8]`: linha 325

## Red Teaming de IA

Arquivo: `docs/notes/red_teaming_ia.mdx`

### Dados bibliográficos e links

55. **O promotor da fé, com a primeira menção no papado de Leão X (1513 a 1521) e a reforma de 1983, é citado pelo verbete da _New Catholic Encyclopedia_ publicado no Encyclopedia.com.** O Encyclopedia.com hospeda o texto, mas não é a editora da enciclopédia. O verbete da Britannica (`britannica.com/topic/devils-advocate`) respondeu 403, e o PDF da CIA que a nota antiga usava para atribuir o cargo a Sisto V respondeu 404, por isso Sisto V saiu do texto. Abrir a Britannica no navegador e decidir se ela substitui o Encyclopedia.com ou entra ao lado dele.
    - Corpo: linha 20
    - Timeline: linha 133
    - Mapa mental: linha 148
    - Referência: linhas 184 a 188
    - Nota de rodapé `[^1]`: linha 306

## Testing in Production (Shift-Right)

Arquivo: `docs/notes/testes_em_producao.mdx`

### Dados bibliográficos e links

56. **Larry Smith (2001), _Shift-Left Testing_, é citado por uma cópia em site de terceiro (`jacobfilipp.com`).** A cópia confirma título, autor, a edição de setembro de 2001 da _Dr. Dobb's Journal_ e a frase sobre integrar a garantia de qualidade ao desenvolvimento. O endereço oficial (`drdobbs.com/shiftleft-testing/184404768`, com e sem `www`) não resolveu DNS nesta rodada, e o Wayback Machine recusou acesso automatizado. Volume e páginas da revista não foram confirmados, por isso ficaram fora da referência. Abrir o endereço oficial ou uma cópia arquivada dele no navegador e decidir se ele substitui o link da cópia e se volume e páginas entram na referência.
    - Corpo: linha 24
    - Timeline: linha 64
    - Mapa mental: linha 123
    - Referência: linhas 154 e 156
    - Nota de rodapé `[^1]`: linha 218

## Engenharia do Caos Contínua

Arquivo: `docs/notes/engenharia_caos_continua.mdx`

### Fatos sem checagem na fonte original

57. **O Chaos Monkey surgiu "por volta de 2010".** Sustentado pela InfoWorld (Carey, 2020), que diz que a ferramenta saiu do trabalho de engenharia do Netflix por volta de 2010. A Wikipedia (_Chaos engineering_) diz que ele foi inventado em 2011 e cita o post _The Netflix Simian Army_, de julho de 2011. O blog técnico do Netflix respondeu 403 nesta rodada (`techblog.netflix.com`, `netflixtechblog.com` e `medium.com/netflix-techblog`), e o Wayback Machine recusou acesso automatizado. Abrir no navegador os posts do Netflix de 2010 e 2011 e decidir entre "por volta de 2010" e 2011.
    - Corpo: linha 26
    - Timeline: linha 33
    - Mapa mental: linha 122
    - Referência: linhas 160 a 166
    - Nota de rodapé `[^2]`: linha 252
58. **O post de Yury Izrailevsky de julho de 2011 e o lançamento do Chaos Monkey como código aberto em 30 de julho de 2012 são citados só por fontes secundárias.** O post de 2011 vem da InfoWorld, e a data de 2012 vem da Network World (Butler, 2012), que noticiou o lançamento no mesmo dia. Os dois posts originais do blog técnico do Netflix (_The Netflix Simian Army_, 2011, e _Chaos Monkey released into the wild_, 2012) responderam 403. Abrir os dois no navegador e decidir se entram nas Referências ao lado das secundárias.
    - Corpo: linhas 26 e 28
    - Timeline: linhas 34 e 35
    - Mapa mental: linha 123
    - Referência: linhas 168 a 174
    - Nota de rodapé `[^3]`: linha 254
