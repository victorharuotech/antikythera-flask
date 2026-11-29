# Mecanismo de Anticítera · apresentação do conceito

*Um roteiro em 10 lâminas. Cada seção abaixo é uma "lâmina" para apresentar o projeto.*

---

## 1 · Um céu que cabe numa caixa

<img src="telas/00-capa.png" alt="Capa do site" width="760">

O Mecanismo de Anticítera é o computador analógico mais antigo que conhecemos: uma caixa de madeira de cerca de **34 × 18 × 9 cm**, com dezenas de **engrenagens de bronze**, construída na Grécia por volta do **século II a.C.**

Este projeto o reconstrói como um **site interativo**: você gira a manivela e o céu antigo se move.

---

## 2 · O achado

| Ano | O que aconteceu |
|---|---|
| c. 70–60 a.C. | Um navio romano carregado de obras gregas afunda perto da ilha de Anticítera. |
| 1900 | Mergulhadores de esponja encontram o naufrágio. |
| 1901 | O bloco de bronze corroído sobe junto com as estátuas. |
| 1902 | Valerios Stais repara numa engrenagem no meio da corrosão. |
| 1974 | Derek de Solla Price publica *Gears from the Greeks*, com raios X. |
| 2005 | Tomografias revelam milhares de letras gravadas: um "manual de instruções". |
| 2021 | Freeth e a equipe da UCL propõem um modelo completo, com os planetas. |

> Pergunta para a plateia: *como se reconhece uma engrenagem num bloco de corrosão verde?*

---

## 3 · O conceito: astronomia virou aritmética

Os babilônios descobriram que o céu se repete em **ciclos**:

- **235 meses lunares ≈ 19 anos solares** (ciclo metônico)
- **Os eclipses se repetem a cada 223 meses** (ciclo de Saros)
- **254 voltas da Lua no zodíaco a cada 19 anos**

A sacada grega foi transformar essas razões em **contagem de dentes**. O trem da Lua faz isso:

```
64/38 × 48/24 × 127/32 = 254/19
```

A roda de **127 dentes** existe porque 254 = 2 × 127, e 127 é primo. Não dava para fazer com rodas menores.

> É um modelo do cosmos que **calcula**, e não apenas representa.

---

## 4 · Frente: o céu

<img src="telas/01-frente.png" alt="Mostrador frontal" width="760">

- **Anel externo:** calendário egípcio, 365 dias (12 × 30 + 5). Podia ser girado, porque não tinha ano bissexto.
- **Zodíaco:** 12 casas gravadas em grego: ΚΡΙΟΣ, ΤΑΥΡΟΣ, …, ΧΗΛΑΙ (as garras do Escorpião).
- **Ponteiros:** Sol, Lua (com uma bola meio prateada que mostra a fase) e os cinco planetas.
- **Pino e ranhura:** duas rodas em eixos quase alinhados fazem a Lua acelerar e desacelerar. No site dá para desligar esse truque.

---

## 5 · Verso: os ciclos

<img src="telas/02-verso.png" alt="Espirais do verso" width="760">

- **Espiral metônica:** 235 casas em 5 voltas. Um pino percorre o sulco de dentro para fora.
- **Mostradores dos Jogos e Calípico:** o ciclo de quatro anos dos jogos (Olímpia, Nemeia, Ístmia, Pítia…) e o de 76 anos.
- **Espiral de Saros:** 223 casas, com **Σ** (eclipse da Lua) e **Η** (eclipse do Sol). No site, os glifos são calculados pela distância da Lua aos nodos, a mesma lógica dos astrônomos antigos.
- **Exeligmo:** soma 0, 8 ou 16 horas às previsões de cada Saros.

---

## 6 · Engrenagens e planta técnica

<img src="telas/03-engrenagens.png" alt="Trem de engrenagens" width="370"> <img src="telas/04-planta-tecnica.png" alt="Planta técnica" width="370">

O trem lunar gira com os dentes reais, e cada roda encaixa na vizinha. A planta técnica mostra a caixa em três vistas cotadas (frontal, corte e posterior), com os ponteiros se movendo junto com a manivela.

---

## 7 · O diário de campo

<img src="telas/05-diario-ideia.png" alt="Diário: a ideia" width="370"> <img src="telas/06-diario-astra-planeta.png" alt="Diário: Astra Planeta" width="370">

<img src="telas/07-diario-calendario-egipcio.png" alt="Diário: calendário egípcio" width="370"> <img src="telas/08-diario-casas.png" alt="Diário: as casas" width="370">

As explicações ficam num **diário de explorador**, com anotações à mão, fita adesiva e carimbos, e ilustradas no estilo das **figuras negras** dos vasos gregos: fundo laranja, silhuetas pretas e detalhes riscados.

- **A ideia:** o conceito e uma cena imaginada de César recebendo o mecanismo.
- **Astra Planeta:** os cinco planetas, com desenho, glifo (♄︎ ♃︎ ♂︎ ♀︎ ☿︎), nome grego e posição ao vivo.
- **Calendário egípcio:** as três estações do Nilo (cheia, semeadura e colheita) e os 13 meses, navegáveis, com deuses e festas.
- **As casas:** o significado de cada signo gravado no zodíaco.

Tudo no diário é **ao vivo**: gire a manivela e o "o Sol está aqui" muda de casa.

---

## 8 · Como foi construído

```mermaid
flowchart LR
  A[astro.py · Python] --> B[app.py · Flask API]
  B --> C[ephemeris.js · interpolação]
  B --> E[app.js · painel e diário]
  C --> D[dials.js · canvas]
  F[sketches.js · ilustrações SVG] --> E
```

- **Python calcula, JavaScript desenha.** O servidor manda lotes de posições à frente da manivela; o navegador preenche 60 quadros por segundo entre elas.
- **O caminho mais curto no ciclo:** ao passar de 359° para 0°, a interpolação segue em frente em vez de dar uma volta para trás.
- **Testes** conferem calendários, o equinócio de 2024 e o eclipse lunar real de março de 2025.
- **Visual:** a identidade escura Saturnian no instrumento e as figuras negras no diário.

<img src="telas/10-celular.png" alt="O site no celular" width="220">

---

## 9 · Missões para a plateia

1. Clique em **Próximo eclipse** e ache o Η de 6 de fevereiro de 2027 na espiral de Saros.
2. Volte para **205 a.C.** e descubra por que essa data é o "zero" das espirais.
3. Encontre um planeta **andando para trás**.
4. Desligue o **pino e ranhura** e meça o atraso da Lua.
5. Descubra em que **mês egípcio** você nasceu.

---

## 10 · O que fica

- Um objeto de **2.100 anos** que ainda gera perguntas: quem fez, para onde ia, quando começa a contagem.
- **A prova** de que a ciência grega sabia transformar observação em máquina.
- **Um convite:** abrir o diário, girar a manivela e continuar escavando.

<br>

**Autoria: Victor Haruo** · 2026
