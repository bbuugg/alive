"use client";

import { useEffect } from "react";

const Analytics = () => {
  useEffect(() => {
    const baiduScript = document.createElement("script");
    baiduScript.src = `https://hm.baidu.com/hm.js?21b7bdfdf86788ee7a36fa67274e78c7`;
    baiduScript.async = true;
    document.head.appendChild(baiduScript);

    return () => {
      document.head.removeChild(baiduScript);
    };
  }, []);

  return null;
};

export default Analytics;
