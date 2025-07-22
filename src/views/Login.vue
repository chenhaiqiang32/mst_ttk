<template>
  <div class="login-out">
    <img class="login-icon" src="@/assets/login-icon.png" alt="登录图标" />
    <div class="login-container">
      <div class="login-illustration">
        <h2 class="illustration-title">{{ t("login.title") }}</h2>
        <p class="illustration-subtitle">{{ t("login.subtitle") }}</p>
        <LoginIllustration class="illustration-img" />
      </div>
      <div class="login-form">
        <h1 class="form-title">{{ t("login.welcome") }}</h1>
        <a-form :model="form" class="arco-form" @submit="handleLogin">
          <a-form-item
            field="companyNo"
            :rules="[{ required: true, message: t('login.companyId') }]"
          >
            <a-input
              v-model="form.companyNo"
              :placeholder="t('login.companyId')"
            />
          </a-form-item>
          <a-form-item
            field="username"
            :rules="[{ required: true, message: t('login.username') }]"
          >
            <a-input
              v-model="form.username"
              :placeholder="t('login.username')"
            />
          </a-form-item>
          <a-form-item
            field="password"
            :rules="[{ required: true, message: t('login.password') }]"
          >
            <a-input-password
              v-model="form.password"
              :placeholder="t('login.password')"
            />
          </a-form-item>
          <a-form-item>
            <a-button type="primary" html-type="submit" long>{{
              t("login.submit")
            }}</a-button>
          </a-form-item>
          <a-form-item>
            <a-checkbox
              v-model="form.agree"
              style="
                font-family: Source Han Sans CN, Source Han Sans CN;
                font-weight: 400;
                font-size: 14px;
                color: #333f4e;
                line-height: 20px;
                text-align: left;
                font-style: normal;
                text-transform: none;
              "
              >{{ t("login.agree") }}
              <a-link @click.prevent="goToAgreement">{{
                t("login.agreement")
              }}</a-link></a-checkbox
            >
          </a-form-item>
        </a-form>
      </div>
    </div>
    <div class="login-bottom">
      <div class="login-bottom-word">
        <div style="text-align: center">{{ t("login.privacy") }}</div>
        <div style="text-align: center">
          {{ t("login.copyright") }}
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive } from "vue";
import { useRouter } from "vue-router";
import { Message } from "@arco-design/web-vue";
import { login } from "@/api/auth";
import LoginIllustration from "@/assets/login-illustration.svg";
import { useI18n } from "vue-i18n";

const { t } = useI18n();

const router = useRouter();
const form = reactive({
  companyNo: "EU0003",
  username: "WW11",
  password: "123456",
  agree: false,
});

const goToAgreement = () => {
  router.push("/agreement");
};

const handleLogin = async () => {
  if (!form.agree) {
    Message.error(t("login.agreeError"));
    return;
  }

  try {
    const response = await login({
      companyNo: form.companyNo,
      username: form.username,
      password: form.password,
      userClient: "3",
    });
    if (response.code !== 200) {
      // Message.error(response.message);
      return;
    }
    let responseData = response.data;
    // Store token if your API returns one
    if (responseData.token) {
      localStorage.setItem("token", responseData.token);
      localStorage.setItem("refreshToken", responseData.refreshToken);
    }

    Message.success("登录成功");
    router.push("/");
  } catch (error) {
    console.error("Login failed:", error);
    // Error message is already handled by the axios interceptor
  }
};
</script>

<style scoped>
.login-out {
  display: flex;
  flex-direction: column;
  height: 100vh;
  width: 100vw;
  overflow: hidden;
  background: url("@/assets/login-bg.png") no-repeat center center;
  background-size: 100% 100%;
}
.login-icon {
  position: absolute;
  top: 32px;
  left: 32px;
  width: 244px;
  height: 44px;
  border-radius: 0px 0px 0px 0px;
}
.login-bottom {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 64px;
  color: #7d8592;
  font-family: Source Han Sans CN, Source Han Sans CN;
  font-weight: 400;
  font-size: 12px;
  color: #7d8592;
  text-align: center;
  font-style: normal;
  text-transform: none;
}
.login-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
}
.login-illustration {
  width: 360px;
  height: 460px;
  background: #165dff;
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  align-items: flex-start;
  color: white;
  padding: 60px 33px 0 32px;
  border-radius: 18px 0 0 18px;
  box-shadow: 0 8px 32px 0 rgba(16, 30, 54, 0.12);
  box-sizing: border-box;
}
.illustration-title {
  font-family: Source Han Sans CN;
  font-weight: 700;
  font-size: 32px;
  line-height: 1.2;
  margin-bottom: 10px;
  overflow-wrap: break-word;
  word-wrap: break-word;
  word-break: break-word;
}
.illustration-subtitle {
  font-family: Source Han Sans CN;
  font-weight: 400;
  font-size: 16px;
  line-height: 1em;
  margin-bottom: 18px;
}
.illustration-img {
  width: 100%;
}
.privacy-link {
  position: absolute;
  right: 0;
  bottom: 0;
  cursor: pointer;
  text-decoration: underline;
}
.login-form {
  width: 440px;
  background: #fff;
  padding: 57px 40px 56px 62px;
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  border-radius: 0 18px 18px 0;
  box-shadow: 0 8px 32px 0 rgba(16, 30, 54, 0.12);
  height: 460px;
  box-sizing: border-box;
}
.form-title {
  font-family: Source Han Sans CN, Source Han Sans CN;
  font-weight: 500;
  font-size: 26px;
  color: #3c4658;
  text-align: left;
  font-style: normal;
  line-height: 0;
  text-transform: none;
}
.arco-form {
  width: 100%;
  margin: 0 auto;
}
:deep(.arco-form-item) {
  margin-top: 18px;
  margin-bottom: 0px;
}
:deep(.arco-col-19) {
  flex: none;
  width: 96%;
}
:deep(.arco-form-item-label-col) {
  display: none;
}
:deep(.arco-col-5) {
  flex: 0 0 0;
  width: auto;
}
.forgot-password {
  width: 100%;
  text-align: right;
  display: block;
}
</style>
