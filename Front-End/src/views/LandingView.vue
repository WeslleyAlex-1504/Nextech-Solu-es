<template>
  <main class="landing-page">
    <header class="site-header">
      <RouterLink class="brand" to="/" aria-label="Nextech - página inicial">
        <span class="brand-mark" aria-hidden="true">
          <svg viewBox="0 0 32 32" fill="none">
            <path d="M5 8.5 16 3l11 5.5v15L16 29 5 23.5v-15Z" />
            <path d="m5.5 8.8 10.5 5.4 10.5-5.4M16 14.5V28" />
            <path d="m10 5.9 11 5.6" />
          </svg>
        </span>
        <span class="brand-name">NEXTECH<span>.</span></span>
      </RouterLink>

      <nav class="site-nav" aria-label="Navegação principal">
        <a href="#recursos">Recursos</a>
        <a href="#sobre">Sobre a plataforma</a>
      </nav>

      <div class="header-actions">
        <RouterLink class="login-link" to="/login">Entrar</RouterLink>
        <RouterLink class="button button--small" to="/cadastro">Criar conta</RouterLink>
      </div>
    </header>

    <section id="sobre" class="hero">
      <div class="hero-copy">
        <p class="eyebrow"><span class="eyebrow-dot" /> GESTÃO DE TI, SEM COMPLICAÇÃO</p>
        <h1>Mais clareza para cuidar da sua <span>tecnologia.</span></h1>
        <p class="hero-description">
          A Nextech ajuda sua equipe a organizar os equipamentos de TI, acompanhar chamados e
          manter as informações importantes sempre à mão.
        </p>
        <div class="hero-actions">
          <RouterLink class="button" to="/cadastro">
            Começar agora
            <v-icon icon="mdi-arrow-right" size="18" />
          </RouterLink>
          <RouterLink class="button button--quiet" to="/login">Já tenho uma conta</RouterLink>
        </div>
        <div class="hero-note">
          <v-icon icon="mdi-check-circle-outline" size="18" />
          Um espaço único para acompanhar a rotina de TI da sua empresa.
        </div>
      </div>

      <div class="hero-visual" aria-label="Ilustração da plataforma Nextech">
        <div class="visual-glow" />
        <div class="orbit orbit--one" />
        <div class="orbit orbit--two" />
        <div class="preview-card">
          <div class="preview-heading">
            <div class="preview-brand">
              <span class="preview-mark"><v-icon icon="mdi-cube-outline" size="17" /></span>
              <span>NEXTECH</span>
            </div>
            <span class="preview-menu"><i /><i /><i /></span>
          </div>
          <div class="preview-title">
            <div>
              <span class="preview-caption">ESPAÇO DE TRABALHO</span>
              <strong>Visão geral</strong>
            </div>
            <span class="preview-avatar">TI</span>
          </div>
          <div class="preview-modules">
            <div class="preview-module">
              <span class="module-icon module-icon--sage">
                <v-icon icon="mdi-laptop" size="19" />
              </span>
              <span><strong>Equipamentos</strong><small>Inventário centralizado</small></span>
              <v-icon icon="mdi-chevron-right" size="18" class="module-arrow" />
            </div>
            <div class="preview-module">
              <span class="module-icon module-icon--sand">
                <v-icon icon="mdi-ticket-outline" size="19" />
              </span>
              <span><strong>Chamados</strong><small>Solicitações acompanhadas</small></span>
              <v-icon icon="mdi-chevron-right" size="18" class="module-arrow" />
            </div>
            <div class="preview-module">
              <span class="module-icon module-icon--blue">
                <v-icon icon="mdi-wrench-outline" size="19" />
              </span>
              <span><strong>Manutenções</strong><small>Histórico organizado</small></span>
              <v-icon icon="mdi-chevron-right" size="18" class="module-arrow" />
            </div>
          </div>
          <div class="preview-footer">
            <span class="preview-status-dot" />
            Tudo organizado em um só lugar
          </div>
        </div>
        <div class="floating-note">
          <span class="floating-note-icon"><v-icon icon="mdi-shield-check-outline" size="19" /></span>
          <span><strong>Mais controle</strong><small>no dia a dia da TI</small></span>
        </div>
        <span class="visual-spark visual-spark--one" />
        <span class="visual-spark visual-spark--two" />
      </div>
    </section>

    <section id="recursos" class="features">
      <div class="section-intro">
        <p class="eyebrow eyebrow--muted">FEITA PARA A ROTINA DA SUA EQUIPE</p>
        <h2>O essencial para manter a TI em ordem.</h2>
        <p>
          Encontre as informações que precisa sem espalhar controles por planilhas e conversas.
        </p>
      </div>

      <div class="feature-grid">
        <article class="feature-card">
          <span class="feature-icon feature-icon--sage">
            <v-icon icon="mdi-laptop" size="23" />
          </span>
          <h3>Inventário de equipamentos</h3>
          <p>
            Registre ativos, consulte detalhes e localize informações como responsável, situação e
            localização.
          </p>
        </article>
        <article class="feature-card">
          <span class="feature-icon feature-icon--sand">
            <v-icon icon="mdi-ticket-outline" size="23" />
          </span>
          <h3>Acompanhamento de chamados</h3>
          <p>
            Reúna as solicitações de suporte e acompanhe o andamento dos atendimentos da equipe.
          </p>
        </article>
        <article class="feature-card">
          <span class="feature-icon feature-icon--blue">
            <v-icon icon="mdi-wrench-outline" size="23" />
          </span>
          <h3>Informações de manutenção</h3>
          <p>
            Consulte o histórico de intervenções e tenha mais contexto para cuidar dos equipamentos.
          </p>
        </article>
      </div>
    </section>

    <section class="closing">
      <div>
        <p class="eyebrow eyebrow--light">ORGANIZAÇÃO QUE FAZ DIFERENÇA</p>
        <h2>Tenha uma visão mais clara da sua estrutura de TI.</h2>
        <p>Entre na plataforma ou crie sua conta para começar.</p>
      </div>
      <div class="closing-actions">
        <RouterLink class="button button--light" to="/cadastro">Criar minha conta</RouterLink>
        <RouterLink class="closing-login" to="/login">Entrar na plataforma</RouterLink>
      </div>
    </section>

    <footer class="site-footer">
      <RouterLink class="brand brand--footer" to="/" aria-label="Nextech - página inicial">
        <span class="brand-mark" aria-hidden="true">
          <svg viewBox="0 0 32 32" fill="none">
            <path d="M5 8.5 16 3l11 5.5v15L16 29 5 23.5v-15Z" />
            <path d="m5.5 8.8 10.5 5.4 10.5-5.4M16 14.5V28" />
            <path d="m10 5.9 11 5.6" />
          </svg>
        </span>
        <span class="brand-name">NEXTECH<span>.</span></span>
      </RouterLink>
      <p>Gestão de inventário e suporte de TI.</p>
    </footer>
  </main>
</template>

<style scoped>
.landing-page {
  min-height: 100vh;
  overflow: hidden;
  color: #25291c;
  background: #f7f8f2;
  font-family: 'DM Sans', 'Segoe UI', sans-serif;
}

.site-header,
.site-nav,
.header-actions,
.brand,
.hero-actions,
.hero-note,
.preview-heading,
.preview-brand,
.preview-title,
.preview-modules,
.preview-module,
.preview-footer,
.floating-note,
.closing,
.closing-actions,
.site-footer {
  display: flex;
  align-items: center;
}

.site-header {
  position: relative;
  z-index: 2;
  min-height: 82px;
  justify-content: space-between;
  padding: 0 clamp(24px, 6vw, 88px);
  border-bottom: 1px solid rgb(37 41 28 / 8%);
}

.brand {
  gap: 10px;
  color: inherit;
  text-decoration: none;
}

.brand-mark {
  display: grid;
  width: 35px;
  height: 35px;
  place-items: center;
  border-radius: 11px;
  color: #e3e7d3;
  background: #25291c;
}

.brand-mark svg {
  width: 23px;
  height: 23px;
  stroke: currentColor;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-width: 1.5;
}

.brand-name {
  font-family: 'Manrope', 'Segoe UI', sans-serif;
  font-size: 0.96rem;
  font-weight: 800;
  letter-spacing: 0.08em;
}

.brand-name > span {
  color: #75805e;
}

.site-nav {
  gap: 34px;
  margin-left: 60px;
}

.site-nav a,
.login-link {
  color: #62675b;
  font-size: 0.86rem;
  font-weight: 600;
  text-decoration: none;
  transition: color 150ms ease;
}

.site-nav a:hover,
.login-link:hover,
.closing-login:hover {
  color: #25291c;
}

.header-actions {
  gap: 21px;
}

.button {
  display: inline-flex;
  min-height: 48px;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 0 20px;
  border: 1px solid #25291c;
  border-radius: 10px;
  color: #f2f4ea;
  background: #25291c;
  font-size: 0.87rem;
  font-weight: 700;
  text-decoration: none;
  transition:
    background-color 150ms ease,
    transform 150ms ease;
}

.button:hover {
  background: #3b4330;
  transform: translateY(-1px);
}

.button--small {
  min-height: 40px;
  padding: 0 16px;
  border-radius: 9px;
  font-size: 0.82rem;
}

.hero {
  position: relative;
  display: grid;
  min-height: 590px;
  grid-template-columns: minmax(0, 1fr) minmax(360px, 0.9fr);
  align-items: center;
  gap: 36px;
  padding: 56px clamp(24px, 9vw, 132px) 74px;
  background:
    radial-gradient(ellipse at 79% 45%, rgb(227 231 211 / 80%), transparent 42%),
    #f7f8f2;
}

.hero-copy {
  position: relative;
  z-index: 1;
  max-width: 590px;
  padding-bottom: 8px;
}

.eyebrow {
  display: flex;
  align-items: center;
  gap: 9px;
  margin: 0 0 20px;
  color: #65704f;
  font-size: 0.69rem;
  font-weight: 700;
  letter-spacing: 0.13em;
}

.eyebrow-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #77845c;
  box-shadow: 0 0 0 4px rgb(119 132 92 / 13%);
}

.hero h1 {
  max-width: 570px;
  margin: 0;
  font-family: 'Manrope', 'Segoe UI', sans-serif;
  font-size: clamp(2.7rem, 5vw, 4.5rem);
  font-weight: 700;
  letter-spacing: -0.065em;
  line-height: 1.07;
}

.hero h1 span {
  color: #707b57;
}

.hero-description {
  max-width: 510px;
  margin: 22px 0 27px;
  color: #686d62;
  font-size: 1rem;
  line-height: 1.75;
}

.hero-actions {
  flex-wrap: wrap;
  gap: 12px;
}

.button--quiet {
  border-color: #d3d7c8;
  color: #34392c;
  background: transparent;
}

.button--quiet:hover {
  background: #eef0e7;
}

.hero-note {
  gap: 8px;
  margin-top: 24px;
  color: #767b70;
  font-size: 0.77rem;
}

.hero-note :deep(.v-icon) {
  color: #76815c;
}

.hero-visual {
  position: relative;
  display: grid;
  min-height: 420px;
  place-items: center;
}

.visual-glow {
  position: absolute;
  width: min(34vw, 400px);
  aspect-ratio: 1;
  border-radius: 50%;
  background: radial-gradient(circle, rgb(189 194 191 / 34%), rgb(227 231 211 / 8%) 62%, transparent 70%);
}

.orbit {
  position: absolute;
  border: 1px solid rgb(37 41 28 / 9%);
  border-radius: 50%;
}

.orbit--one {
  width: 380px;
  height: 380px;
}

.orbit--two {
  width: 310px;
  height: 310px;
}

.preview-card {
  position: relative;
  z-index: 1;
  width: min(100%, 382px);
  padding: 21px;
  border: 1px solid rgb(37 41 28 / 8%);
  border-radius: 19px;
  background: #fff;
  box-shadow: 0 25px 70px rgb(37 41 28 / 13%);
  transform: rotate(2deg);
}

.preview-heading {
  justify-content: space-between;
  padding-bottom: 17px;
  border-bottom: 1px solid #eff0e9;
  color: #5b614f;
  font-size: 0.65rem;
  font-weight: 800;
  letter-spacing: 0.12em;
}

.preview-brand {
  gap: 7px;
}

.preview-mark {
  display: grid;
  width: 26px;
  height: 26px;
  place-items: center;
  border-radius: 8px;
  color: #e3e7d3;
  background: #25291c;
}

.preview-menu {
  display: flex;
  gap: 3px;
}

.preview-menu i {
  width: 3px;
  height: 3px;
  border-radius: 50%;
  background: #a6aa9d;
}

.preview-title {
  justify-content: space-between;
  padding: 19px 0;
}

.preview-title > div,
.preview-module > span:nth-child(2),
.floating-note > span:last-child {
  display: grid;
  gap: 4px;
}

.preview-caption {
  color: #969a8c;
  font-size: 0.58rem;
  font-weight: 700;
  letter-spacing: 0.1em;
}

.preview-title strong {
  font-size: 1.04rem;
  letter-spacing: -0.02em;
}

.preview-avatar {
  display: grid;
  width: 31px;
  height: 31px;
  place-items: center;
  border-radius: 50%;
  color: #545d42;
  background: #e8ebdf;
  font-size: 0.64rem;
  font-weight: 800;
}

.preview-modules {
  flex-direction: column;
  gap: 9px;
}

.preview-module {
  gap: 11px;
  padding: 11px;
  border: 1px solid #eff0e9;
  border-radius: 11px;
}

.preview-module > span:nth-child(2) {
  flex: 1;
}

.preview-module strong {
  font-size: 0.73rem;
  font-weight: 700;
}

.preview-module small {
  color: #8d9186;
  font-size: 0.61rem;
}

.module-icon {
  display: grid;
  width: 36px;
  height: 36px;
  flex: 0 0 36px;
  place-items: center;
  border-radius: 10px;
}

.module-icon--sage,
.feature-icon--sage {
  color: #4a5139;
  background: #e8ebdf;
}

.module-icon--sand,
.feature-icon--sand {
  color: #a16e2a;
  background: #f5eddf;
}

.module-icon--blue,
.feature-icon--blue {
  color: #527385;
  background: #e8eef0;
}

.module-arrow {
  color: #a1a597;
}

.preview-footer {
  gap: 8px;
  margin-top: 16px;
  color: #777d6b;
  font-size: 0.63rem;
  font-weight: 600;
}

.preview-status-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #7d9a64;
}

.floating-note {
  position: absolute;
  z-index: 2;
  right: -2px;
  bottom: 42px;
  gap: 10px;
  padding: 12px 15px;
  border: 1px solid rgb(37 41 28 / 7%);
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 12px 30px rgb(37 41 28 / 11%);
}

.floating-note-icon {
  display: grid;
  width: 35px;
  height: 35px;
  place-items: center;
  border-radius: 10px;
  color: #4e5e3a;
  background: #e9eddf;
}

.floating-note strong {
  font-size: 0.71rem;
}

.floating-note small {
  color: #8b9082;
  font-size: 0.61rem;
}

.visual-spark {
  position: absolute;
  z-index: 1;
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: #87936d;
  box-shadow: 0 0 0 6px rgb(135 147 109 / 13%);
}

.visual-spark--one {
  top: 72px;
  right: 68px;
}

.visual-spark--two {
  bottom: 102px;
  left: 44px;
  width: 6px;
  height: 6px;
}

.features {
  padding: 76px clamp(24px, 9vw, 132px) 86px;
  background: #fff;
}

.section-intro {
  max-width: 620px;
  margin: 0 auto 38px;
  text-align: center;
}

.eyebrow--muted {
  justify-content: center;
  margin-bottom: 12px;
  color: #858b78;
}

.section-intro h2,
.closing h2 {
  margin: 0;
  font-family: 'Manrope', 'Segoe UI', sans-serif;
  font-size: clamp(1.8rem, 3vw, 2.45rem);
  font-weight: 700;
  letter-spacing: -0.045em;
  line-height: 1.2;
}

.section-intro > p:last-child {
  margin: 13px 0 0;
  color: #75796f;
  font-size: 0.93rem;
  line-height: 1.65;
}

.feature-grid {
  display: grid;
  max-width: 1120px;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 17px;
  margin: 0 auto;
}

.feature-card {
  min-height: 220px;
  padding: 24px;
  border: 1px solid #e8eae1;
  border-radius: 14px;
  background: #fff;
}

.feature-icon {
  display: grid;
  width: 46px;
  height: 46px;
  place-items: center;
  border-radius: 13px;
}

.feature-card h3 {
  margin: 19px 0 8px;
  font-size: 0.98rem;
  font-weight: 700;
}

.feature-card p {
  margin: 0;
  color: #777b71;
  font-size: 0.82rem;
  line-height: 1.65;
}

.closing {
  justify-content: space-between;
  gap: 32px;
  margin: 54px clamp(24px, 9vw, 132px);
  padding: 42px clamp(25px, 5vw, 58px);
  border-radius: 18px;
  color: #f2f4ea;
  background:
    radial-gradient(ellipse at 90% 15%, rgb(227 231 211 / 11%), transparent 33%),
    #25291c;
}

.closing > div:first-child {
  max-width: 570px;
}

.eyebrow--light {
  margin-bottom: 11px;
  color: #bec5ad;
}

.closing h2 {
  font-size: clamp(1.55rem, 2.6vw, 2.15rem);
}

.closing p:last-child {
  margin: 10px 0 0;
  color: #c7cabb;
  font-size: 0.85rem;
}

.closing-actions {
  flex: 0 0 auto;
  flex-direction: column;
  gap: 13px;
}

.button--light {
  min-width: 168px;
  border-color: #e3e7d3;
  color: #25291c;
  background: #e3e7d3;
}

.button--light:hover {
  background: #f2f4ea;
}

.closing-login {
  color: #e3e7d3;
  font-size: 0.78rem;
  font-weight: 600;
  text-decoration: none;
  transition: color 150ms ease;
}

.site-footer {
  min-height: 84px;
  justify-content: space-between;
  padding: 0 clamp(24px, 6vw, 88px);
  border-top: 1px solid rgb(37 41 28 / 8%);
}

.brand--footer .brand-mark {
  width: 30px;
  height: 30px;
  border-radius: 9px;
}

.brand--footer .brand-mark svg {
  width: 20px;
  height: 20px;
}

.brand--footer .brand-name {
  font-size: 0.82rem;
}

.site-footer p {
  margin: 0;
  color: #818579;
  font-size: 0.75rem;
}

@media (max-width: 900px) {
  .site-header {
    padding-inline: 28px;
  }

  .site-nav {
    gap: 20px;
    margin-left: 20px;
  }

  .hero {
    min-height: 530px;
    grid-template-columns: minmax(0, 1fr) minmax(300px, 0.8fr);
    gap: 15px;
    padding-inline: 42px;
  }

  .hero-visual {
    min-height: 360px;
  }

  .orbit--one {
    width: 320px;
    height: 320px;
  }

  .orbit--two {
    width: 260px;
    height: 260px;
  }

  .preview-card {
    padding: 16px;
  }

  .features {
    padding-inline: 42px;
  }

  .closing {
    margin-inline: 42px;
  }
}

@media (max-width: 680px) {
  .site-header {
    min-height: 70px;
    padding-inline: 20px;
  }

  .site-nav {
    display: none;
  }

  .header-actions {
    gap: 13px;
  }

  .login-link {
    font-size: 0.8rem;
  }

  .button--small {
    min-height: 37px;
    padding-inline: 12px;
    font-size: 0.76rem;
  }

  .hero {
    grid-template-columns: 1fr;
    gap: 15px;
    padding: 60px 24px 44px;
  }

  .hero h1 {
    max-width: 490px;
    font-size: clamp(2.7rem, 11vw, 3.8rem);
  }

  .hero-visual {
    min-height: 355px;
  }

  .visual-glow {
    width: 330px;
  }

  .preview-card {
    width: min(100% - 22px, 370px);
  }

  .floating-note {
    right: -1px;
    bottom: 28px;
  }

  .features {
    padding: 58px 22px 64px;
  }

  .section-intro {
    margin-bottom: 27px;
    text-align: left;
  }

  .eyebrow--muted {
    justify-content: flex-start;
  }

  .feature-grid {
    grid-template-columns: 1fr;
  }

  .feature-card {
    min-height: auto;
    padding: 20px;
  }

  .feature-card h3 {
    margin-top: 14px;
  }

  .closing {
    align-items: flex-start;
    flex-direction: column;
    gap: 25px;
    margin: 28px 18px;
    padding: 30px 24px;
  }

  .closing-actions {
    align-items: flex-start;
  }

  .site-footer {
    align-items: flex-start;
    flex-direction: column;
    gap: 12px;
    padding: 21px 22px;
  }
}

@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    scroll-behavior: auto !important;
    transition-duration: 0.01ms !important;
  }
}
</style>
