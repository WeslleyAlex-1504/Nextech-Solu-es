<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const email = ref('')
const password = ref('')
const rememberMe = ref(false)
const showPassword = ref(false)
const message = ref('')
const router = useRouter()

function handleLogin() {
  if (!email.value || !password.value) {
    message.value = 'Informe seu e-mail e sua senha.'
    return
  }

  router.push('/')
}
</script>

<template>
  <main class="login-page">
    <section class="login-card" aria-label="Acesso ao sistema de inventário">
      <div class="login-panel">
        <a class="brand" href="#" aria-label="Início">
          <span class="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 32 32" fill="none">
              <path d="M5 8.5 16 3l11 5.5v15L16 29 5 23.5v-15Z" />
              <path d="m5.5 8.8 10.5 5.4 10.5-5.4M16 14.5V28" />
              <path d="m10 5.9 11 5.6" />
            </svg>
          </span>
          <span class="brand-name">NEXTECH<span>.</span></span>
        </a>

        <div class="form-content">
          <div class="eyebrow"><span></span> PORTAL CORPORATIVO</div>
          <h1>Bom ter você<br />por aqui.</h1>
          <p class="intro">Acesse sua conta para acompanhar o inventário da empresa.</p>

          <form class="login-form" @submit.prevent="handleLogin">
            <label for="email">E-mail corporativo</label>
            <div class="input-wrap">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <rect x="3.5" y="5" width="17" height="14" rx="2.5" />
                <path d="m4.5 7 7.5 6 7.5-6" />
              </svg>
              <input
                id="email"
                v-model="email"
                type="email"
                placeholder="nome@empresa.com"
                autocomplete="username"
                required
              />
            </div>

            <div class="password-label">
              <label for="password">Senha</label>
              <a class="text-link" href="#recuperar-senha">Esqueceu a senha?</a>
            </div>
            <div class="input-wrap">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <rect x="4" y="10" width="16" height="11" rx="2.5" />
                <path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3" />
              </svg>
              <input
                id="password"
                v-model="password"
                :type="showPassword ? 'text' : 'password'"
                placeholder="Digite sua senha"
                autocomplete="current-password"
                required
              />
              <button
                class="visibility-button"
                type="button"
                :aria-label="showPassword ? 'Ocultar senha' : 'Mostrar senha'"
                @click="showPassword = !showPassword"
              >
                <svg v-if="!showPassword" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M2.5 12s3.4-6 9.5-6 9.5 6 9.5 6-3.4 6-9.5 6-9.5-6-9.5-6Z" />
                  <circle cx="12" cy="12" r="2.5" />
                </svg>
                <svg v-else viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M3 3 21 21M10.6 6.2A9.8 9.8 0 0 1 12 6c6.1 0 9.5 6 9.5 6a15 15 0 0 1-3 3.5M6.2 6.7C3.8 8.2 2.5 12 2.5 12s3.4 6 9.5 6c1 0 1.9-.2 2.7-.5" />
                  <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
                </svg>
              </button>
            </div>

            <label class="remember-option">
              <input v-model="rememberMe" type="checkbox" />
              <span class="custom-checkbox" aria-hidden="true"></span>
              <span>Manter conectado</span>
            </label>

            <p v-if="message" class="form-message" role="status">{{ message }}</p>
            <button class="submit-button" type="submit">
              Entrar na plataforma
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </button>
          </form>

          <p class="help-text">
            Precisa de ajuda?
            <a href="mailto:suporte@empresa.com">Fale com o suporte</a>
          </p>
        </div>

        <p class="copyright">© 2025 Nextech. Todos os direitos reservados.</p>
      </div>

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
    </section>
  </main>
</template>

<style>
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Manrope:wght@400;500;600;700;800&display=swap');

:root {
  font-family: 'DM Sans', sans-serif;
  color: #25291c;
  background: #e3e7d3;
  font-synthesis: none;
  text-rendering: optimizeLegibility;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  font-optical-sizing: auto;
  font-weight: 400;

  --sage: #e3e7d3;
  --mist: #bdc2bf;
  --stone: #989c94;
  --ink: #25291c;
}

* {
  box-sizing: border-box;
}

body {
  min-width: 320px;
  min-height: 100vh;
  margin: 0;
}

button,
input {
  font: inherit;
}

button,
a {
  -webkit-tap-highlight-color: transparent;
}

a {
  color: inherit;
}

.login-page {
  display: grid;
  min-height: 100vh;
  padding: 46px;
  place-items: center;
  background:
    radial-gradient(ellipse at 12% 9%, rgb(255 255 255 / 54%), transparent 36%),
    var(--sage);
}

.login-card {
  display: grid;
  width: min(1120px, 100%);
  min-height: 690px;
  grid-template-columns: 1fr 1fr;
  overflow: hidden;
  border: 1px solid rgb(37 41 28 / 7%);
  border-radius: 20px;
  background: #fbfcf8;
  box-shadow: 0 28px 80px rgb(37 41 28 / 13%);
}

.login-panel {
  display: flex;
  min-width: 0;
  flex-direction: column;
  padding: 42px 64px 32px;
}

.brand {
  display: inline-flex;
  width: fit-content;
  align-items: center;
  gap: 10px;
  text-decoration: none;
}

.brand-mark {
  display: grid;
  width: 35px;
  height: 35px;
  place-items: center;
  border-radius: 10px;
  background: var(--ink);
}

.brand-mark svg {
  width: 23px;
  stroke: var(--sage);
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-width: 1.45;
}

.brand-name {
  font-family: 'Manrope', sans-serif;
  font-size: 15px;
  font-weight: 800;
  letter-spacing: 1.45px;
}

.brand-name span {
  color: var(--stone);
}

.form-content {
  width: 100%;
  max-width: 366px;
  margin: auto;
  padding: 38px 0 36px;
}

.eyebrow {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--stone);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 1.55px;
}

.eyebrow span,
.status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #747d60;
}

h1,
h2,
p {
  margin-top: 0;
}

h1 {
  margin: 17px 0 10px;
  font-family: 'Manrope', sans-serif;
  font-size: clamp(32px, 3.4vw, 40px);
  font-weight: 600;
  letter-spacing: -1.9px;
  line-height: 1.18;
}

.intro {
  margin-bottom: 30px;
  color: #777b72;
  font-size: 13px;
  line-height: 1.7;
}

.login-form {
  display: flex;
  flex-direction: column;
}

.login-form > label,
.password-label label {
  margin-bottom: 8px;
  color: #41443b;
  font-size: 12px;
  font-weight: 600;
}

.input-wrap {
  display: flex;
  height: 48px;
  align-items: center;
  gap: 11px;
  padding: 0 13px;
  border: 1px solid #e1e3dc;
  border-radius: 7px;
  background: #fff;
  transition: border-color 160ms ease, box-shadow 160ms ease;
}

.input-wrap:focus-within {
  border-color: #989c94;
  box-shadow: 0 0 0 3px rgb(152 156 148 / 15%);
}

.input-wrap > svg,
.visibility-button svg {
  width: 17px;
  flex: 0 0 auto;
  fill: none;
  stroke: #989c94;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-width: 1.6;
}

.input-wrap input {
  width: 100%;
  min-width: 0;
  border: 0;
  outline: 0;
  background: transparent;
  color: var(--ink);
  font-size: 12px;
}

.input-wrap input::placeholder {
  color: #a6a99f;
}

.password-label {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 20px;
}

.password-label label {
  margin-bottom: 8px;
}

.text-link,
.help-text a {
  color: #565c48;
  font-size: 11px;
  font-weight: 600;
  text-decoration: none;
}

.text-link:hover,
.help-text a:hover {
  text-decoration: underline;
  text-underline-offset: 3px;
}

.visibility-button {
  display: grid;
  flex: 0 0 auto;
  padding: 4px;
  border: 0;
  background: transparent;
  cursor: pointer;
}

.visibility-button svg {
  width: 18px;
}

.remember-option {
  display: inline-flex;
  width: fit-content;
  align-items: center;
  gap: 9px;
  margin: 17px 0 22px;
  color: #686b62;
  cursor: pointer;
  font-size: 11px;
}

.remember-option input {
  position: absolute;
  width: 1px;
  height: 1px;
  opacity: 0;
}

.custom-checkbox {
  display: grid;
  width: 15px;
  height: 15px;
  place-items: center;
  border: 1px solid #c9ccc4;
  border-radius: 4px;
  background: #fff;
}

.remember-option input:checked + .custom-checkbox {
  border-color: var(--ink);
  background: var(--ink);
}

.remember-option input:checked + .custom-checkbox::after {
  width: 7px;
  height: 4px;
  border-bottom: 1.5px solid white;
  border-left: 1.5px solid white;
  content: '';
  transform: translateY(-1px) rotate(-45deg);
}

.remember-option input:focus-visible + .custom-checkbox {
  outline: 3px solid rgb(152 156 148 / 40%);
  outline-offset: 2px;
}

.form-message {
  margin: -7px 0 14px;
  color: #6b463c;
  font-size: 11px;
  line-height: 1.5;
}

.submit-button {
  display: flex;
  height: 49px;
  align-items: center;
  justify-content: center;
  gap: 10px;
  border: 1px solid var(--ink);
  border-radius: 7px;
  background: var(--ink);
  color: #f7f8f2;
  cursor: pointer;
  font-size: 12px;
  font-weight: 600;
  transition: background 160ms ease, transform 160ms ease;
}

.submit-button:hover {
  background: #3a4030;
  transform: translateY(-1px);
}

.submit-button:focus-visible,
.visibility-button:focus-visible,
a:focus-visible {
  outline: 3px solid rgb(152 156 148 / 55%);
  outline-offset: 3px;
}

.submit-button svg {
  width: 16px;
  fill: none;
  stroke: currentColor;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-width: 1.7;
}

.help-text {
  margin: 24px 0 0;
  color: #85877f;
  font-size: 11px;
  text-align: center;
}

.help-text a {
  margin-left: 3px;
}

.copyright {
  margin: 0;
  color: #a0a299;
  font-size: 10px;
}

.visual-panel {
  position: relative;
  display: flex;
  min-width: 0;
  flex-direction: column;
  overflow: hidden;
  padding: 34px 38px 27px;
  background:
    radial-gradient(ellipse at 45% 51%, rgb(189 194 191 / 15%), transparent 44%),
    var(--ink);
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

.visual-topline .status-dot {
  width: 6px;
  height: 6px;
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
  margin-bottom: 12px;
  color: #aeb39f;
  font-size: 9px;
  font-weight: 600;
  letter-spacing: 1.65px;
}

.visual-copy h2 {
  margin-bottom: 10px;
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
  .login-page {
    padding: 24px;
  }

  .login-panel {
    padding-right: 40px;
    padding-left: 40px;
  }

  .visual-panel {
    padding-right: 27px;
    padding-left: 27px;
  }

  .floating-tag {
    right: -4px;
  }
}

@media (max-width: 700px) {
  .login-page {
    padding: 0;
    background: #fbfcf8;
  }

  .login-card {
    min-height: 100vh;
    grid-template-columns: 1fr;
    border: 0;
    border-radius: 0;
    box-shadow: none;
  }

  .login-panel {
    min-height: 100vh;
    padding: 27px max(26px, calc((100vw - 420px) / 2)) 24px;
  }

  .form-content {
    padding: 54px 0;
  }

  .visual-panel {
    display: none;
  }
}

@media (max-height: 760px) and (min-width: 701px) {
  .login-page {
    padding-top: 22px;
    padding-bottom: 22px;
  }

  .login-card {
    min-height: 640px;
  }

  .login-panel {
    padding-top: 30px;
    padding-bottom: 23px;
  }

  .form-content {
    padding-top: 25px;
    padding-bottom: 24px;
  }

  .visual-copy {
    margin-top: 37px;
  }

  .illustration {
    min-height: 230px;
  }
}
</style>
