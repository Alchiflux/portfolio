import { defineStore } from "pinia";

export const useSiderStore = defineStore("sider", {
  state: () => ({ collapsed: false }),
});
