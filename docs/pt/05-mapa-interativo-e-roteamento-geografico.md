# Módulo 05: Mapa Interativo e Roteamento Geográfico

## 1. Objetivo Funcional e Rotas de Acesso
O módulo de Mapas e Rotas possibilita a visualização espacial de clientes e atendimentos agendados, permitindo traçar rotas eficientes, calcular distâncias entre paradas e geolocalizar novos endereços em tempo real.

* **Rotas de Acesso**:
  * `/admin/user/map-works`: Mapa operacional interativo de ordens e rotas.
  * `/admin/user/routes`: Relação de rotas e zonas logísticas.
  * `/admin/user/route/:rou_uuid`: Cadastro e edição de rota.

---

## 2. Mapa Operacional de Trabalhos (`MapWorksComponent`)
* **Localização do código**: `src/app/admin/user/map-works/`
* **Mecanismo Cartográfico (MapLibre GL)**:
  * Renderização vetorial acelerada via WebGL com comandos de rotação, inclinação e zoom.
  * **Opções de Estilo de Mapa**:
    * *Voyager / Voyager no labels*: Cartografia rica com detalhes urbanos para o dia.
    * *Positron / Positron no labels*: Camada clara e minimalista, ótima para destacar muitas paradas.
    * *Dark Matter / Dark Matter no labels*: Tema escuro de alto contraste para operações noturnas.
    * *No Base*: Sem camada de fundo para foco exclusivo nas polilinhas.
* **Geocodificação e Busca de Endereços (`GeocoderService`)**:
  * Caixa de pesquisa com autocompletar conectado ao serviço Nominatim/OpenStreetMap.
  * A seleção do endereço posiciona um marcador de teste (`marcadorTemporal`) com latitude e longitude precisas.
* **Polilinhas de Rota e Distâncias de Trajeto**:
  * Traçado automático de linhas conectando clientes da mesma rota (`showPolylines`).
  * Cálculo dinâmico das distâncias entre cada parada em metros ou quilômetros (`showSegmentDistances`).
* **Marcadores e Popups Informativos**:
  * Pinos coloridos identificando a rota correspondente.
  * Janela popup ao clicar no marcador: Razão social, endereço, ordem de visita e total de ordens pendentes (`pendingWorksCount`).
  * **Modo de Edição (`isEditionMode`)**: Permite a reorganização manual da ordem das visitas.

---

## 3. Estrutura de Rotas (`RoutesComponent` / `RouteComponent`)
* **Localização do código**: `src/app/admin/user/routes/` e `src/app/admin/user/route/`
* Define os setores e zonas geográficas de atendimento (ex.: "Zona Sul", "Centro", "Distrito Industrial"), associando nome, cor representativa e ordem de execução.
