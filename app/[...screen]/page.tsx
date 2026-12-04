import {notFound} from "next/navigation";
import Screen from "@/components/harisgrid/Screen";
const screens=new Set(["workspaces","cooperative","customer/dashboard","customer/support","worker/dashboard","worker/earnings","admin/dashboard","admin/cases","society/geo-dispatch","federation/intelligence","notifications"]);
export default async function Page({params}:{params:Promise<{screen:string[]}>}){const {screen}=await params;if(!screens.has(screen.join("/"))&&!(screen.length===2&&screen[0]==="verify"))notFound();return <Screen/>;}
