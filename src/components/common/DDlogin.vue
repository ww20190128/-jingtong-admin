<template>
  <iframe
    :id="options.id"
    :src="src"
    frameborder="0"
    scrolling="no"
    :width="options.width"
    :height="options.height"
    :class="options.className"
    v-if="options.flag"
    style="margin-top:0px;"/>
</template>

<script>
export default {
  data() {
    return {
      // url: "https://login.dingtalk.com/login/qrcode.htm?goto="
      url: "https://api.pwmqr.com/qrcode/create/?url="
    };
  },
  props: ["options"],
  computed: {
    src() {
      const { goto, style, href } = this.options;
      let src = this.url + encodeURIComponent(goto);
      src += style ? "&style=" + style : "";
      src += href ? "&href=" + href : "";
      return src;
    }
  }
};
</script>