<div align="center">

# Mecanismo de Anticítera

### ΜΗΧΑΝΙΣΜΟΣ ΤΩΝ ΑΝΤΙΚΥΘΗΡΩΝ

**Um computador de bronze de 2.100 anos, reconstruído para você girar a manivela.**

<img src="docs/telas/00-capa.png" alt="Capa do site: título Mecanismo de Anticítera sobre fundo escuro, com o mostrador de bronze" width="820">

[Apresentação do conceito](docs/APRESENTACAO.md) · [Telas](docs/telas/) · [Como rodar](#-como-rodar) · [Missões de campo](#-missões-de-campo)

</div>

---

## 📜 Diário de campo, entrada zero

> **Páscoa de 1900, ilha de Anticítera, mar Egeu.** Uma tempestade obriga um barco de mergulhadores de esponja a se abrigar na ilha. Ao descer, um deles volta à superfície assustado: lá embaixo há "cavalos mortos e mulheres apodrecendo". Eram estátuas de bronze e mármore, espalhadas pelo fundo junto ao casco de um navio romano afundado por volta de 70–60 a.C.
>
> **1901.** Entre as estátuas sobe um bloco de madeira e bronze corroído, tão sem graça que ninguém nota.
>
> **1902.** O arqueólogo Valerios Stais olha o bloco rachado e vê **uma engrenagem**. Dentes triangulares, perfeitos. Algo que não deveria existir na Antiguidade.

Mais de um século de raios X, tomografias e muita teimosia depois, sabemos o que é: uma calculadora astronômica grega. Gire a manivela e ela mostra onde estão o Sol, a Lua e os planetas, qual é a fase da Lua, a data em dois calendários, os próximos eclipses e até o ano dos Jogos Olímpicos.

Este projeto é uma **reconstrução digital e interativa** desse objeto. Python calcula o céu, JavaScript desenha os mostradores, e você é quem gira a manivela.

---

## 🔭 O que você encontra

| | |
|---|---|
| <img src="docs/telas/01-frente.png" alt="Mostrador frontal com zodíaco, anel egípcio e ponteiros" width="420"> | **Frente · céu.** Zodíaco grego, calendário egípcio de 365 dias, Sol, Lua com fase e os cinco planetas, como na reconstrução de Freeth (2021). |
| <img src="docs/telas/02-verso.png" alt="Verso com as espirais metônica e de Saros lado a lado" width="420"> | **Verso · ciclos.** A espiral metônica (235 meses = 19 anos) e a de Saros (223 meses), com os eclipses marcados Σ (Lua) e Η (Sol). |
| <img src="docs/telas/03-engrenagens.png" alt="Trem de engrenagens lunar e pino e ranhura" width="420"> | **Engrenagens.** O trem lunar 64/38 × 48/24 × 127/32 = 254/19 girando de verdade, e o truque do pino e ranhura que faz a Lua acelerar. |
| <img src="docs/telas/04-planta-tecnica.png" alt="Planta técnica azul com três vistas cotadas" width="420"> | **Planta técnica.** Três vistas cotadas da caixa (34 × 18 × 9 cm), com legenda e carimbo, e os ponteiros se mexendo junto. |

Mais abaixo na página há um **diário de campo** ilustrado no estilo das figuras negras dos vasos gregos:

| | |
|---|---|
| <img src="docs/telas/05-diario-ideia.png" alt="Página do diário: a ideia, com ilustração de César" width="420"> | **A ideia.** Por que isso é "astronomia virando aritmética", e uma cena imaginada: César recebendo o mecanismo. |
| <img src="docs/telas/06-diario-astra-planeta.png" alt="Cartões dos cinco planetas com desenho e glifo" width="420"> | **Astra Planeta.** As cinco estrelas errantes, com desenho, glifo astrológico, nome grego, deus e posição ao vivo. |
| <img src="docs/telas/07-diario-calendario-egipcio.png" alt="Calendário egípcio navegável com estações e meses" width="420"> | **Calendário egípcio.** As três estações do Nilo e os 13 meses (com os 5 dias extras), navegáveis, cada um com seu deus, sua festa e seu trabalho no campo. |
| <img src="docs/telas/08-diario-casas.png" alt="As doze casas do zodíaco com nomes gregos" width="420"> | **As casas.** O que significa cada nome gravado no zodíaco (ΧΗΛΑΙ são as garras do Escorpião!), e quem está em cada casa agora. |

---

## 🗺️ Missões de campo

Arqueologia se faz com perguntas. Abra o mecanismo e tente:

- [ ] **O eclipse que vem aí.** Clique em *Próximo eclipse*. Em que casa da espiral de Saros ele cai? Confira se o 6 de fevereiro de 2027 aparece como Η, um eclipse solar (ele é real: anular).
- [ ] **De volta a 205 a.C.** Use *205 a.C. · início do ciclo*. Em que mês as espirais metônica e de Saros estão? Por que alguém escolheria essa data como "zero"?
- [ ] **Um planeta dando ré.** Procure um cartão com "andando para trás" em *Astra Planeta*. Avance de mês em mês e descubra quando ele volta a andar para a frente.
- [ ] **Desligue o truque grego.** Desligue a *anomalia lunar* no painel e veja quanto a Lua se atrasa. Qual é o maior desvio que você consegue?
- [ ] **Seu aniversário egípcio.** Ponha a data do seu nascimento em *Ir para a data*. Em que mês egípcio você nasceu? Que deus cuidava dele?
- [ ] **A prova dos 19 anos.** Anote a fase da Lua de hoje, avance 19 anos e compare. É por isso que a espiral metônica tem 235 casas.
- [ ] **O caminho da Lua.** Pause numa lua cheia perto da linha tracejada dos nodos. Vai ter eclipse?

> Achou algo estranho, bonito ou errado? Abra uma *issue*. Todo bom diário de campo tem anotações nas margens.

---

## 🏺 Perguntas que ainda estão em aberto

O mecanismo ainda guarda segredos. Algumas pistas para quem quiser cavar mais:

- **Quem fez?** Uma oficina em Rodes, na tradição de Hiparco e Posidônio? Os nomes dos meses são do calendário coríntio, o que aponta para Siracusa ou o Épiro.
- **Para onde ia?** O navio levava obras gregas, quase certamente para clientes ricos em Roma.
- **Quando começa a contagem?** 205 a.C. (Carman e Evans) e 178 a.C. (Freeth) são as duas épocas mais defendidas.
- **E os planetas?** Só sobreviveram as inscrições que falam deles. As engrenagens dos planetas são reconstrução moderna, e por isso há debate.
- **Quantas peças faltam?** Restaram 82 fragmentos e 30 engrenagens. As reconstruções completas precisam de dezenas a mais, deduzidas das inscrições e dos furos que sobraram.

---

## ⚙️ Como rodar

```bash
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
.venv/bin/python app.py
```

Abra http://localhost:5050.

```bash
.venv/bin/python -m unittest discover -s tests -v
```

### Publicar no Render

O repositório já traz um [`render.yaml`](render.yaml). No [Render](https://render.com), escolha **New → Blueprint**, aponte para este repositório e confirme. Ele instala as dependências e sobe o site com `gunicorn`. No plano gratuito, o primeiro acesso depois de um tempo parado pode levar uns 30 segundos.

### Como funciona por dentro

```mermaid
flowchart LR
  A[astro.py<br>calendários, Sol, Lua, planetas,<br>ciclos e eclipses] --> B[app.py<br>API Flask]
  B -- /api/ephemeris --> C[ephemeris.js<br>janela de amostras<br>e interpolação]
  B -- /api/state --> E[app.js<br>painel e diário]
  C --> D[dials.js<br>canvas das 4 vistas]
  F[sketches.js<br>ilustrações em figuras negras] --> E
```

O céu é calculado em Python. Como os mostradores redesenham 60 vezes por segundo, o navegador pede um lote de posições à frente da manivela e preenche os quadros entre elas, sem chamar o servidor a cada quadro.

| Rota | O que devolve |
|---|---|
| `GET /api/ephemeris?start=JD&step=0.25&count=200` | posições dos ponteiros em intervalos regulares (step ≤ 0,5 dia) |
| `GET /api/state?jd=JD` | textos do painel, ciclos, mês egípcio e próximo eclipse |
| `GET /api/saros/<ciclo>` | os glifos de eclipse das 223 casas de um ciclo de Saros |
| `GET /api/date?y=205&m=4&d=28&era=BC` | data do calendário para Dia Juliano |
| `GET /api/presets` | hoje, 205 a.C. e o naufrágio |

As posições usam fórmulas modernas simplificadas: para datas antigas, a precisão é de um ou dois graus.

---

## 📚 Para ir mais fundo

- Freeth et al. (2021), [*A Model of the Cosmos in the ancient Greek Antikythera Mechanism*](https://www.nature.com/articles/s41598-021-84310-w), *Scientific Reports*.
- [Antikythera Mechanism Research Project](http://www.antikythera-mechanism.gr/): as tomografias que revelaram as inscrições.
- [Museu Arqueológico Nacional de Atenas](https://www.namuseum.gr/en/), onde os fragmentos estão expostos.
- [Mecanismo de Anticítera na Wikipédia](https://pt.wikipedia.org/wiki/Mecanismo_de_Anticítera) ([versão em inglês](https://en.wikipedia.org/wiki/Antikythera_mechanism), bem mais completa).
- [Theoi: Astra Planeta](https://www.theoi.com/Gallery/T30.1.html), os deuses-astro nos vasos gregos.
- Derek de Solla Price (1974), *Gears from the Greeks*: o livro que começou a decifrar o mecanismo.

---

<div align="center">

**Autoria: Victor Haruo** · 2026

<sub>As ilustrações são criações originais no estilo da cerâmica grega. A cena de César é imaginada: não há registro de que ele tenha visto o mecanismo.</sub>

</div>
