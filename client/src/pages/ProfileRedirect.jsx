import { useEffect } from "react";
export function Navigate() { useEffect(() => { location.hash = "login"; }, []); return null; }
