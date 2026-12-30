export interface Metric {
  name: string;
  indicatorId: string;
}

export const nationalMetrics: Metric[] = [
  { name: "年末总人口", indicatorId: "806083491dbe46a08995783945a30b9d" },
  { name: "国内生产总值", indicatorId: "7dc6a2ee6c614960b7059991e0cc4d96" },
  { name: "人均国内生产总值", indicatorId: "eb4d93f19d57495c89f98875e03e01be" },
  { name: "居民人均可支配收入", indicatorId: "305bba1e881e413b91f32a06a4be65fd" },
];

export const regionalMetrics: Metric[] = [
  { name: "年末常住人口", indicatorId: "4810ad6e9ddc41fc804a66134afe587f" },
  { name: "地区生产总值", indicatorId: "aff57de5ee994283974705914fbed246" },
  { name: "人均地区生产总值", indicatorId: "779b419f7be14d8f823e5e61810a4909" },
  { name: "全体居民人均可支配收入", indicatorId: "bda568266e4c445b867d25626e1f6b8a" },
];
