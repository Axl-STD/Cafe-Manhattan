export interface Product {

  id:number;

  nombre:string;

  descripcion:string;

  precio:number;

  categoria:string;

  rating:number;

}

export const products:Product[]=[

{
id:1,
nombre:"Espresso",
descripcion:"Café intenso preparado con granos premium.",
precio:20,
categoria:"Calientes",
rating:5
},

{
id:2,
nombre:"Americano",
descripcion:"Espresso acompañado con agua caliente.",
precio:22,
categoria:"Calientes",
rating:5
},

{
id:3,
nombre:"Latte",
descripcion:"Espresso con leche cremosa.",
precio:28,
categoria:"Calientes",
rating:5
},

{
id:4,
nombre:"Cappuccino",
descripcion:"Espuma suave y café intenso.",
precio:30,
categoria:"Calientes",
rating:5
},

{
id:5,
nombre:"Mocha",
descripcion:"Chocolate, espresso y leche.",
precio:32,
categoria:"Calientes",
rating:5
},

{
id:6,
nombre:"Caramel Macchiato",
descripcion:"Leche, vainilla y caramelo.",
precio:35,
categoria:"Calientes",
rating:5
},

{
id:7,
nombre:"Cold Brew",
descripcion:"Extracción lenta durante horas.",
precio:30,
categoria:"Fríos",
rating:5
},

{
id:8,
nombre:"Iced Latte",
descripcion:"Latte servido con hielo.",
precio:29,
categoria:"Fríos",
rating:5
},

{
id:9,
nombre:"Frappé",
descripcion:"Bebida fría con café y hielo.",
precio:34,
categoria:"Fríos",
rating:5
},

{
id:10,
nombre:"Smoothie Mango",
descripcion:"Mango natural.",
precio:32,
categoria:"Smoothies",
rating:5
},

{
id:11,
nombre:"Smoothie Fresa",
descripcion:"Fresas frescas.",
precio:32,
categoria:"Smoothies",
rating:5
},

{
id:12,
nombre:"Smoothie Frutos Rojos",
descripcion:"Mezcla de frutos rojos.",
precio:34,
categoria:"Smoothies",
rating:5
},

{
id:13,
nombre:"Té Helado",
descripcion:"Limón natural.",
precio:22,
categoria:"Refrescantes",
rating:5
},

{
id:14,
nombre:"Limonada con Hierbabuena",
descripcion:"Muy refrescante.",
precio:25,
categoria:"Refrescantes",
rating:5
}

];