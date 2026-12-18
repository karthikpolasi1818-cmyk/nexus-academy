export const languages = [
 {id:"javascript",name:"JavaScript",ext:"js",runnable:true,starter:"function solve(input) {\n  // Your solution\n  return null;\n}"},
 {id:"python",name:"Python 3",ext:"py",runnable:true,starter:"def solve(input):\n    # Your solution\n    return None\n"},
 {id:"typescript",name:"TypeScript",ext:"ts",runnable:true,starter:"function solve(input: any): unknown {\n  // Your solution\n  return null;\n}"},
 {id:"cpp",name:"C++",ext:"cpp",runnable:false,starter:"#include <iostream>\nusing namespace std;\n\nint main() {\n    // Read the problem input and produce the expected result.\n    return 0;\n}\n"},
 {id:"c",name:"C",ext:"c",runnable:false,starter:"#include <stdio.h>\n\nint main(void) {\n    /* Your solution */\n    return 0;\n}\n"},
 {id:"java",name:"Java",ext:"java",runnable:false,starter:"public class Main {\n    public static void main(String[] args) {\n        // Your solution\n    }\n}\n"},
 {id:"csharp",name:"C#",ext:"cs",runnable:false,starter:"using System;\n\nclass Program {\n    static void Main() {\n        // Your solution\n    }\n}\n"},
 {id:"go",name:"Go",ext:"go",runnable:false,starter:"package main\n\nfunc main() {\n    // Your solution\n}\n"},
 {id:"rust",name:"Rust",ext:"rs",runnable:false,starter:"fn main() {\n    // Your solution\n}\n"},
 {id:"kotlin",name:"Kotlin",ext:"kt",runnable:false,starter:"fun main() {\n    // Your solution\n}\n"},
 {id:"other",name:"Other language",ext:"txt",runnable:false,starter:""}
] as const;
export type Language = typeof languages[number]["id"];
export const storageKey = (id:string, lang:Language) => lang==="javascript"?id:id+":"+lang;
export function validDraftKey(key:string, ids:Set<string>) {
 if(ids.has(key))return true;
 const [id,lang,...rest]=key.split(":");
 return rest.length===0&&ids.has(id)&&languages.some(l=>l.id===lang&&l.id!=="javascript");
}
export const languageInfo=(id:Language)=>languages.find(l=>l.id===id)??languages[0];
export const starterFor=(id:Language,original:string)=>id==="javascript"?original:languageInfo(id).starter;
