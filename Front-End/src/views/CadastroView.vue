<script setup lang="ts">
import { computed, ref } from 'vue'
import InventoryVisualPanel from '@/components/layout/InventoryVisualPanel.vue'
import { ApiError, authService } from '@/services'

const name = ref('')
const email = ref('')
const password = ref('')
const confirmPassword = ref('')
const company = ref('Prisma & Soluções')
const showPassword = ref(false)
const showConfirmPassword = ref(false)
const message = ref('')
const isSuccess = ref(false)
const isSubmitting = ref(false)

const passwordsMatch = computed(
  () => password.value.length > 0 && password.value === confirmPassword.value,
)

const passwordMeetsRequirements = computed(
  () =>
    password.value.length >= 8 &&
    /[A-Z]/.test(password.value) &&
    /[a-z]/.test(password.value) &&
    /[0-9]/.test(password.value) &&
    /[^a-zA-Z0-9]/.test(password.value),
)

async function handleRegister() {
  message.value = ''
  isSuccess.value = false

  if (!name.value.trim() || !email.value.trim() || !password.value || !confirmPassword.value) {
    message.value = 'Preencha todos os campos obrigatórios.'
    return
  }

  if (!passwordMeetsRequirements.value) {
    message.value =
      'A senha deve ter pelo menos 8 caracteres, incluindo maiúscula, minúscula, número e caractere especial.'
    return
  }

  if (!passwordsMatch.value) {
    message.value = 'A confirmação da senha não corresponde à senha.'
    return
  }

  isSubmitting.value = true

  try {
    await authService.register({
      name: name.value,
      email: email.value,
      password: password.value,
    })
    isSuccess.value = true
    message.value = 'Cadastro realizado. Você já pode entrar com seu e-mail e senha.'
  } catch (error) {
    if (error instanceof ApiError) {
      const validationMessage = Object.values(error.errors).flat()[0]
      message.value = validationMessage ?? error.message
    } else {
      message.value = error instanceof Error ? error.message : 'Não foi possível concluir o cadastro.'
    }
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <main class="register-page">
    <section class="register-card" aria-label="Cadastro de usuário">
      <div class="register-panel">
        <RouterLink class="brand" to="/" aria-label="Voltar para a página inicial">
          <span class="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 32 32" fill="none">
              <path d="M5 8.5 16 3l11 5.5v15L16 29 5 23.5v-15Z" />
              <path d="m5.5 8.8 10.5 5.4 10.5-5.4M16 14.5V28" />
              <path d="m10 5.9 11 5.6" />
            </svg>
          </span>
          <span class="brand-name">NEXTECH<span>.</span></span>
        </RouterLink>

        <div class="form-content">
          <div class="eyebrow"><span></span> NOVO CADASTRO</div>
          <h1>Crie sua conta.</h1>
          <p class="intro">Informe seus dados para acessar o sistema da empresa.</p>

          <form class="register-form" @submit.prevent="handleRegister">
            <div class="field">
              <label for="register-name">Nome completo</label>
              <div class="input-wrap">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <circle cx="12" cy="8" r="3.5" />
                  <path d="M5 20a7 7 0 0 1 14 0" />
                </svg>
                <input
                  id="register-name"
                  v-model="name"
                  type="text"
                  placeholder="Seu nome completo"
                  autocomplete="name"
                  required
                />
              </div>
            </div>

            <div class="field">
              <label for="register-email">E-mail corporativo</label>
              <div class="input-wrap">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <rect x="3.5" y="5" width="17" height="14" rx="2.5" />
                  <path d="m4.5 7 7.5 6 7.5-6" />
                </svg>
                <input
                  id="register-email"
                  v-model="email"
                  type="email"
                  placeholder="nome@empresa.com"
                  autocomplete="username"
                  required
                />
              </div>
            </div>

            <div class="field">
              <label for="register-company">Empresa</label>
              <div class="input-wrap company-wrap">
                <input
                  id="register-company"
                  v-model="company"
                  type="text"
                  readonly
                  autocomplete="organization"
                />
              </div>
            </div>

            <div class="field">
              <label for="register-password">Senha</label>
              <div class="input-wrap">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <rect x="4" y="10" width="16" height="11" rx="2.5" />
                  <path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3" />
                </svg>
                <input
                  id="register-password"
                  v-model="password"
                  :type="showPassword ? 'text' : 'password'"
                  placeholder="8+ caracteres, com letras, número e símbolo"
                  autocomplete="new-password"
                  minlength="8"
                  required
                />
                <button
                  class="visibility-button"
                  type="button"
                  :aria-label="showPassword ? 'Ocultar senha' : 'Mostrar senha'"
                  @click="showPassword = !showPassword"
                >
                  {{ showPassword ? 'Ocultar' : 'Mostrar' }}
                </button>
              </div>
            </div>

            <div class="field">
              <label for="confirm-password">Confirmar senha</label>
              <div class="input-wrap">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <rect x="4" y="10" width="16" height="11" rx="2.5" />
                  <path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3" />
                </svg>
                <input
                  id="confirm-password"
                  v-model="confirmPassword"
                  :type="showConfirmPassword ? 'text' : 'password'"
                  placeholder="Digite a senha novamente"
                  autocomplete="new-password"
                  minlength="8"
                  required
                  :aria-invalid="confirmPassword.length > 0 && !passwordsMatch"
                />
                <button
                  class="visibility-button"
                  type="button"
                  :aria-label="showConfirmPassword ? 'Ocultar confirmação' : 'Mostrar confirmação'"
                  @click="showConfirmPassword = !showConfirmPassword"
                >
                  {{ showConfirmPassword ? 'Ocultar' : 'Mostrar' }}
                </button>
              </div>
              <small
                v-if="confirmPassword.length > 0"
                :class="passwordsMatch ? 'password-ok' : 'password-error'"
              >
                {{ passwordsMatch ? 'As senhas coincidem.' : 'As senhas não coincidem.' }}
              </small>
            </div>

            <p v-if="message" :class="['form-message', isSuccess ? 'success' : 'error']" role="status">
              {{ message }}
            </p>

            <button class="submit-button" type="submit" :disabled="isSubmitting">
              {{ isSubmitting ? 'Enviando...' : 'Criar cadastro' }}
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </button>

            <p class="help-text">
              Já tem uma conta?
              <RouterLink to="/login">Entrar</RouterLink>
            </p>
          </form>
        </div>

        <p class="copyright">© 2025 Nextech. Todos os direitos reservados.</p>
      </div>

      <InventoryVisualPanel />
    </section>
  </main>
</template>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Manrope:wght@400;500;600;700;800&display=swap');

.register-page {
  position: fixed;
  inset: 0;
  display: grid;
  height: 100vh;
  height: 100dvh;
  min-height: 0;
  overflow: hidden;
  padding: clamp(12px, 4vh, 46px);
  place-items: center;
  background:
    radial-gradient(ellipse at 12% 9%, rgb(255 255 255 / 54%), transparent 36%),
    #e3e7d3;
  color: #25291c;
  font-family: 'DM Sans', sans-serif;
}

.register-card {
  display: grid;
  width: min(1120px, 100%);
  height: min(760px, 100%);
  min-height: 0;
  grid-template-columns: 1fr 1fr;
  overflow: hidden;
  border: 1px solid rgb(37 41 28 / 7%);
  border-radius: 20px;
  background: #fbfcf8;
  box-shadow: 0 28px 80px rgb(37 41 28 / 13%);
}

.register-panel {
  display: flex;
  min-width: 0;
  flex-direction: column;
  padding: 32px 64px 24px;
}

.brand {
  display: inline-flex;
  width: fit-content;
  flex: 0 0 auto;
  align-items: center;
  gap: 10px;
  color: inherit;
  text-decoration: none;
}

.brand-mark {
  display: grid;
  width: 35px;
  height: 35px;
  place-items: center;
  border-radius: 10px;
  background: #25291c;
}

.brand-mark svg {
  width: 23px;
  stroke: #e3e7d3;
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
  color: #989c94;
}

.form-content {
  width: 100%;
  max-width: 366px;
  margin: auto;
  padding: 12px 0;
}

.eyebrow {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #989c94;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 1.55px;
}

.eyebrow span {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #747d60;
}

h1 {
  margin: 12px 0 8px;
  font-family: 'Manrope', sans-serif;
  font-size: clamp(30px, 3.2vw, 38px);
  font-weight: 600;
  letter-spacing: -1.7px;
  line-height: 1.18;
}

.intro {
  margin: 0 0 17px;
  color: #777b72;
  font-size: 13px;
  line-height: 1.6;
}

.register-form {
  display: flex;
  flex-direction: column;
  gap: 9px;
}

.field {
  display: grid;
  gap: 5px;
}

.field label {
  color: #41443b;
  font-size: 12px;
  font-weight: 600;
}

.input-wrap {
  display: flex;
  height: 42px;
  min-width: 0;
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

.input-wrap > svg {
  width: 17px;
  height: 17px;
  flex: 0 0 auto;
  fill: none;
  stroke: #989c94;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-width: 1.5;
}

.input-wrap input {
  width: 100%;
  min-width: 0;
  height: 100%;
  border: 0;
  outline: 0;
  background: transparent;
  color: #25291c;
  font: inherit;
  font-size: 12px;
}

.input-wrap input::placeholder {
  color: #a4a79a;
}

.company-wrap {
  background: #f1f2eb;
}

.company-wrap input {
  color: #686b62;
}

.visibility-button {
  flex: 0 0 auto;
  border: 0;
  background: transparent;
  color: #686b62;
  cursor: pointer;
  font-size: 10px;
  font-weight: 600;
}

.password-ok,
.password-error {
  font-size: 10px;
}

.password-ok {
  color: #47704e;
}

.password-error {
  color: #a33d35;
}

.form-message {
  margin: 0;
  font-size: 11px;
  line-height: 1.5;
}

.form-message.error {
  color: #8f322b;
}

.form-message.success {
  color: #47704e;
}

.submit-button {
  display: flex;
  height: 45px;
  flex: 0 0 auto;
  align-items: center;
  justify-content: center;
  gap: 10px;
  border: 1px solid #25291c;
  border-radius: 7px;
  background: #25291c;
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

.submit-button svg {
  width: 17px;
  fill: none;
  stroke: currentColor;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-width: 1.7;
}

.help-text {
  margin: 0;
  color: #8b8e84;
  font-size: 11px;
  text-align: center;
}

.help-text a {
  color: #44483a;
  font-weight: 600;
  text-decoration: none;
}

.help-text a:hover {
  text-decoration: underline;
}

.copyright {
  margin: 0;
  color: #a0a299;
  font-size: 10px;
}

@media (max-width: 900px) {
  .register-page {
    padding: 24px;
  }

  .register-panel {
    padding-right: 40px;
    padding-left: 40px;
  }
}

@media (max-width: 700px) {
  .register-page {
    padding: 0;
    background: #fbfcf8;
  }

  .register-card {
    height: 100%;
    min-height: 0;
    grid-template-columns: 1fr;
    border: 0;
    border-radius: 0;
    box-shadow: none;
  }

  .register-panel {
    min-height: 0;
    padding: 18px max(26px, calc((100vw - 420px) / 2)) 16px;
  }

  .form-content {
    padding: 8px 0;
  }

  .register-form {
    gap: 7px;
  }

  .input-wrap {
    height: 40px;
  }

  .copyright {
    display: none;
  }

  :deep(.visual-panel) {
    display: none;
  }
}

@media (max-height: 760px) and (min-width: 701px) {
  .register-page {
    padding-top: 12px;
    padding-bottom: 12px;
  }

  .register-card {
    height: 100%;
    min-height: 0;
  }

  .register-panel {
    padding-top: 16px;
    padding-bottom: 16px;
  }

  .form-content {
    padding-top: 8px;
    padding-bottom: 8px;
  }

  h1 {
    margin-top: 8px;
    margin-bottom: 5px;
  }

  .intro {
    margin-bottom: 11px;
  }

  .register-form {
    gap: 6px;
  }

  .input-wrap {
    height: 38px;
  }
}

@media (max-height: 620px) {
  .register-panel {
    padding-top: 10px;
    padding-bottom: 10px;
  }

  .form-content {
    padding: 4px 0;
  }

  .register-form {
    gap: 4px;
  }

  .input-wrap {
    height: 34px;
  }

  .submit-button {
    height: 36px;
  }
}
</style>
