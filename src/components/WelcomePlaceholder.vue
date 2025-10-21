<template>
  <div class="welcome-container has-text-centered">
    
    <div class="logo-icon">
      <img 
        src="https://testingcf.jsdelivr.net/gh/macklee6/hahah/mrlee6.ico" 
        alt="Logo" 
        width="100" 
        height="100"
      >
    </div>

    <h1 class="title is-3 animated-gradient-logo">
      开始您的网络空间探索
    </h1>
    
    <p class="subtitle is-6 has-text-grey-light mt-4">
      在上方输入 IP / 域名 / Shodan语法 以开始
    </p>

  </div>
</template>

<script setup lang="ts">
// This component requires no script logic.
</script>

<style scoped>
.welcome-container {
  padding: 4rem;
  color: #EAEAEA;
  position: relative;
  overflow: hidden;
  background-color: #2e2e2e00; 
  
  /* 保留细微的阴影效果以增加层次感 */
  box-shadow: inset 0 0 30px rgba(0, 0, 0, 0.2);
}

.logo-icon {
  margin-bottom: 2rem;
}

.logo-icon img {
    border-radius: 50%;
    /* 保留之前为图标设计的辉光和边框效果 */
    box-shadow: 0 0 25px rgba(0, 209, 178, 0.3);
    border: 2px solid rgba(0, 209, 178, 0.5);
}

.animated-gradient-logo {
    padding: 0.5rem 0;
    font-weight: 500;
}

.logo-icon img {
  border-radius: 50%;
  box-shadow: 0 0 25px 0 rgba(0, 209, 178, 0.3),
              0 0 50px 0 rgba(0, 209, 178, 0.16);
  border: 2px solid rgba(0, 209, 178, 0.55);
  animation: logo-border-glow 2.8s ease-in-out infinite;
  transition: box-shadow 0.3s;
}

@keyframes logo-border-glow {
  0% {
    box-shadow: 0 0 18px 0 rgba(0,209,178,0.18),
                0 0 36px 0 rgba(0,209,178,0.11);
    border-color: rgba(0, 209, 178, 0.45);
  }
  40% {
    box-shadow: 0 0 36px 2px rgba(0,209,178,0.36),
                0 0 60px 0 rgba(0,209,178,0.18);
    border-color: rgba(0, 209, 178, 0.85);
  }
  100% {
    box-shadow: 0 0 18px 0 rgba(0,209,178,0.18),
                0 0 36px 0 rgba(0,209,178,0.11);
    border-color: rgba(0, 209, 178, 0.45);
  }
}

</style>


