<template>
  <aside class="visual-panel" aria-label="Gestão inteligente de inventário">
    <div class="visual-topline">
      <span class="status-dot"></span>
      <span>GESTÃO INTELIGENTE</span>
      <span class="topline-rule"></span>
      <span>01 — 03</span>
    </div>

    <div class="visual-copy">
      <p>CONTROLE EM CADA DETALHE</p>
      <h2>Seu estoque,<br />em equilíbrio.</h2>
      <span>Uma visão clara para decisões melhores.</span>
    </div>

    <div class="illustration" aria-hidden="true">
      <div class="orbit orbit-one"></div>
      <div class="orbit orbit-two"></div>
      <div class="inventory-card">
        <div class="card-heading">
          <span>VISÃO GERAL</span>
          <span class="card-menu">···</span>
        </div>
        <div class="stock-summary">
          <div>
            <span class="summary-label">ITENS EM ESTOQUE</span>
            <strong>2.486</strong>
          </div>
          <span class="summary-change">+12,8%</span>
        </div>
        <div class="chart">
          <div class="chart-grid"></div>
          <svg viewBox="0 0 360 92" preserveAspectRatio="none">
            <defs>
              <linearGradient id="chartFill" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stop-color="#BDC2BF" stop-opacity=".35" />
                <stop offset="100%" stop-color="#BDC2BF" stop-opacity="0" />
              </linearGradient>
            </defs>
            <path
              class="chart-area"
              d="M0 72C20 69 26 54 46 58s27 17 45 4 25-32 44-27 21 29 42 21 24-36 44-31 27 26 47 16 25-29 43-22 30 18 49 1v72H0Z"
            />
            <path
              class="chart-line"
              d="M0 72C20 69 26 54 46 58s27 17 45 4 25-32 44-27 21 29 42 21 24-36 44-31 27 26 47 16 25-29 43-22 30 18 49 1"
            />
            <circle cx="311" cy="19" r="4" />
          </svg>
        </div>
        <div class="chart-labels">
          <span>SEG</span><span>TER</span><span>QUA</span><span>QUI</span><span>SEX</span><span>SÁB</span>
        </div>
        <div class="card-footer">
          <span><i class="legend-dot"></i> MOVIMENTAÇÃO SEMANAL</span>
          <span>ÚLTIMOS 7 DIAS</span>
        </div>
      </div>
      <div class="floating-tag">
        <span class="tag-icon">↗</span>
        <span><strong>Estoque saudável</strong><small>Atualizado agora</small></span>
      </div>
      <div class="decorative-box box-one"></div>
      <div class="decorative-box box-two"></div>
    </div>

    <div class="visual-bottom">
      <span class="bottom-mark">N.</span>
      <span>INFORMAÇÃO ORGANIZADA. NEGÓCIOS EM MOVIMENTO.</span>
    </div>
  </aside>
</template>

<style scoped>
.visual-panel {
  position: relative;
  display: flex;
  min-width: 0;
  flex-direction: column;
  overflow: hidden;
  padding: 34px 38px 27px;
  background:
    radial-gradient(ellipse at 45% 51%, rgb(189 194 191 / 15%), transparent 44%),
    #25291c;
  color: #f1f2eb;
}

.visual-panel::before {
  position: absolute;
  inset: 0;
  background-image: linear-gradient(rgb(227 231 211 / 2.5%) 1px, transparent 1px),
    linear-gradient(90deg, rgb(227 231 211 / 2.5%) 1px, transparent 1px);
  background-size: 42px 42px;
  content: '';
  mask-image: linear-gradient(to bottom, transparent, #000 16%, #000 82%, transparent);
  pointer-events: none;
}

.visual-topline,
.visual-bottom {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
}

.visual-topline {
  gap: 9px;
  color: #b7bbac;
  font-size: 9px;
  font-weight: 600;
  letter-spacing: 1.15px;
}

.status-dot {
  width: 6px;
  height: 6px;
  flex: 0 0 auto;
  border-radius: 50%;
  background: #bac3a4;
  box-shadow: 0 0 10px rgb(227 231 211 / 35%);
}

.topline-rule {
  height: 1px;
  flex: 1;
  margin: 0 7px;
  background: rgb(227 231 211 / 20%);
}

.visual-copy {
  position: relative;
  z-index: 1;
  margin: 55px 0 0 14px;
}

.visual-copy p {
  margin: 0 0 12px;
  color: #aeb39f;
  font-size: 9px;
  font-weight: 600;
  letter-spacing: 1.65px;
}

.visual-copy h2 {
  margin: 0 0 10px;
  font-family: 'Manrope', sans-serif;
  font-size: clamp(31px, 3.5vw, 42px);
  font-weight: 500;
  letter-spacing: -1.8px;
  line-height: 1.17;
}

.visual-copy > span {
  color: #a4a79a;
  font-size: 11px;
}

.illustration {
  position: relative;
  display: grid;
  min-height: 270px;
  flex: 1;
  place-items: center;
}

.orbit {
  position: absolute;
  width: 365px;
  height: 190px;
  border: 1px solid rgb(189 194 191 / 12%);
  border-radius: 50%;
  transform: rotate(-24deg);
}

.orbit-two {
  width: 410px;
  height: 235px;
  border-color: rgb(189 194 191 / 8%);
  transform: rotate(26deg);
}

.inventory-card {
  position: relative;
  z-index: 1;
  width: min(355px, 92%);
  padding: 17px 18px 13px;
  border: 1px solid rgb(227 231 211 / 15%);
  border-radius: 11px;
  background: linear-gradient(145deg, rgb(68 73 58 / 95%), rgb(43 47 36 / 98%));
  box-shadow: 0 22px 50px rgb(0 0 0 / 25%), inset 0 1px 0 rgb(255 255 255 / 5%);
  transform: perspective(900px) rotateY(-5deg) rotateX(2deg);
}

.card-heading,
.stock-summary,
.card-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.card-heading {
  color: #b7bbac;
  font-size: 8px;
  font-weight: 600;
  letter-spacing: 1px;
}

.card-menu {
  color: #d3d5ca;
  font-size: 17px;
  letter-spacing: 1px;
  line-height: 8px;
}

.stock-summary {
  margin-top: 12px;
}

.stock-summary > div {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.summary-label {
  color: #a8ac9d;
  font-size: 8px;
  letter-spacing: 0.6px;
}

.stock-summary strong {
  color: #f2f3ed;
  font-family: 'Manrope', sans-serif;
  font-size: 25px;
  font-weight: 600;
  letter-spacing: -1px;
}

.summary-change {
  padding: 5px 7px;
  border: 1px solid rgb(189 194 191 / 18%);
  border-radius: 4px;
  color: #d1d8be;
  font-size: 9px;
}

.chart {
  position: relative;
  height: 78px;
  margin-top: 9px;
  overflow: hidden;
}

.chart-grid {
  position: absolute;
  inset: 0;
  background-image: linear-gradient(rgb(227 231 211 / 8%) 1px, transparent 1px);
  background-size: 100% 24px;
}

.chart svg {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: visible;
}

.chart-area {
  fill: url(#chartFill);
}

.chart-line {
  fill: none;
  stroke: #bdc2bf;
  stroke-linecap: round;
  stroke-width: 2;
  vector-effect: non-scaling-stroke;
}

.chart circle {
  fill: #e3e7d3;
  stroke: #bdc2bf;
  stroke-width: 2;
  vector-effect: non-scaling-stroke;
}

.chart-labels {
  display: flex;
  justify-content: space-between;
  color: #999d90;
  font-size: 7px;
  letter-spacing: 0.4px;
}

.card-footer {
  margin-top: 13px;
  padding-top: 11px;
  border-top: 1px solid rgb(227 231 211 / 10%);
  color: #a5a99a;
  font-size: 7px;
  letter-spacing: 0.6px;
}

.card-footer > span:first-child {
  display: flex;
  align-items: center;
  gap: 6px;
}

.legend-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #bdc2bf;
}

.floating-tag {
  position: absolute;
  z-index: 2;
  right: 2px;
  bottom: 24px;
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 9px 12px;
  border: 1px solid rgb(227 231 211 / 14%);
  border-radius: 8px;
  background: #34392b;
  box-shadow: 0 10px 24px rgb(0 0 0 / 22%);
}

.tag-icon {
  display: grid;
  width: 25px;
  height: 25px;
  place-items: center;
  border-radius: 6px;
  background: rgb(189 194 191 / 13%);
  color: #d9deca;
  font-size: 15px;
}

.floating-tag > span:last-child {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.floating-tag strong {
  color: #e9ebe3;
  font-size: 9px;
  font-weight: 500;
}

.floating-tag small {
  color: #a6aa9d;
  font-size: 8px;
}

.decorative-box {
  position: absolute;
  z-index: 0;
  width: 28px;
  height: 28px;
  border: 1px solid rgb(189 194 191 / 23%);
  transform: rotate(30deg);
}

.box-one {
  top: 17%;
  right: 12%;
}

.box-two {
  bottom: 16%;
  left: 2%;
  width: 17px;
  height: 17px;
  border-color: rgb(189 194 191 / 15%);
}

.visual-bottom {
  gap: 10px;
  color: #9da193;
  font-size: 8px;
  font-weight: 500;
  letter-spacing: 0.8px;
}

.bottom-mark {
  color: #e3e7d3;
  font-family: 'Manrope', sans-serif;
  font-size: 17px;
  font-weight: 700;
  letter-spacing: -1px;
}

@media (max-width: 900px) {
  .visual-panel {
    padding-right: 27px;
    padding-left: 27px;
  }

  .floating-tag {
    right: -4px;
  }
}

@media (max-height: 760px) {
  .visual-copy {
    margin-top: 20px;
  }

  .illustration {
    min-height: 230px;
  }
}
</style>
