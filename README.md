# PlantaPet

O PlantaPet é um projeto que desenvolvi com o objetivo de utilizar a tecnologia para facilitar o cuidado e o monitoramento de plantas.

A aplicação permite cadastrar usuários e plantas, acompanhar a umidade do solo quando um ESP32 compatível estiver conectado, simular o controle de irrigação, consultar informações por meio de inteligência artificial, visualizar as plantas em um mapa e acompanhar informações climáticas.

O projeto integra desenvolvimento web, armazenamento local, hardware e inteligência artificial, criando uma solução para tornar o cuidado com as plantas mais simples, organizado e inteligente.

## Funcionalidades

### Cadastro e autenticação de usuários

- Cadastro de novos usuários.
- Login com e-mail e senha.
- Autenticação por meio do servidor backend.
- Dados associados ao usuário autenticado.
- Senhas armazenadas utilizando hash.

### Gerenciamento de plantas

- Cadastro de plantas.
- Edição das informações cadastradas.
- Exclusão de plantas.
- Organização das plantas por usuário.
- Armazenamento dos dados em arquivo JSON.

### Monitoramento de umidade

- Integração com ESP32.
- Consulta da umidade do solo por meio de sensor.
- Exibição das informações recebidas pelo dispositivo.
- Identificação de situações em que o sensor não está funcionando ou não está conectado.

### Controle de irrigação

- Simulação de necessidade de irrigação.
- Exibição de alertas relacionados às plantas.
- Acompanhamento visual da situação de irrigação.

A simulação visual não aciona diretamente o relé ou o sistema físico de irrigação.

### Assistente de inteligência artificial

- Integração com a API da Groq.
- Orientações sobre cuidados com plantas.
- Respostas relacionadas à irrigação, luminosidade, adubação e possíveis problemas.
- Contextualização das respostas com informações da planta selecionada.

### Mapa das plantas

- Visualização das plantas cadastradas em um mapa.
- Localização por endereço.
- Marcadores personalizados para cada planta.
- Destaque da planta selecionada.
- Simulação de alertas de irrigação no mapa.

### Consulta de clima e endereço

- Consulta de informações climáticas.
- Integração com Open-Meteo.
- Consulta de endereços por CEP utilizando ViaCEP.
- Integração com serviços de mapas e localização.

## Tecnologias utilizadas

### Frontend
- React
- JavaScript
- Vite
- CSS
- Leaflet
- React Leaflet

### Backend
- Node.js
- Express
- CORS
- dotenv

### Armazenamento e segurança
- Arquivo JSON.
- Hash de senhas utilizando scrypt.
- Autenticação por tokens.
- API local para comunicação entre frontend e backend.

### Serviços externos
- Groq API.
- Open-Meteo.
- ViaCEP.
- OpenStreetMap.
- Nominatim.

## Estrutura do projeto

```text
PlantaPet/
├── dados/
│   └── plantapet.json
│
├── public/
│
├── server/
│   ├── src/
│   │   └── server.js
│   ├── .env
│   └── package.json
│
├── src/
│   ├── services/
│   │   └── api.js
│   ├── App.jsx
│   ├── App.css
│   └── ...
│
├── index.html
├── package.json
└── README.md
```

## Configuração do projeto

### 1. Instalar as dependências do frontend

Na pasta principal do projeto, execute:

```bash
npm install
```

### 2. Instalar as dependências do backend

Entre na pasta do servidor:

```bash
cd server
```

Instale as dependências:

```bash
npm install
```

### 3. Configurar a chave da inteligência artificial

Crie um arquivo chamado `.env` dentro da pasta `server`.

Adicione:

```env
GROQ_API_KEY=********************
```

Substitua `SUA_CHAVE_DA_GROQ` pela sua chave pessoal da Groq.

A chave deve permanecer somente no backend e nunca deve ser publicada no repositório.

### 4. Iniciar o backend

Dentro da pasta `server`, execute:

```bash
npm run dev
```

O servidor será iniciado em:

```text
http://localhost:3333
```

Para verificar se está funcionando, acesse:

```text
http://localhost:3333/health
```

### 5. Iniciar o frontend

Abra outro terminal na pasta principal do projeto e execute:

```bash
npm run dev
```

A aplicação estará disponível em:

```text
http://localhost:5173
```

## Armazenamento dos dados

O PlantaPet utiliza um arquivo JSON para armazenar os dados localmente.

O arquivo principal de armazenamento está localizado em:

```text
dados/plantapet.json
```

O backend é responsável pelas operações de cadastro, consulta, edição e exclusão dos registros.

## Objetivo do projeto

Desenvolvi o PlantaPet com o objetivo de unir tecnologia e cuidado com as plantas.

A ideia é oferecer uma plataforma que ajude os usuários a acompanhar suas plantas, monitorar informações importantes e receber orientações para melhorar os cuidados no dia a dia.

O projeto também representa meu aprendizado e desenvolvimento nas áreas de programação web, backend, integração com hardware e inteligência artificial.
