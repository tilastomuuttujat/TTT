// Turso-migraatio: vanha Supabase-kokonaisvienti ei enää voi ylikirjoittaa julkaisuja.
// Artikkelit, kuvat ja murrosatlaksen muut aineistot säilyvät entisellään, kunnes
// niiden julkaisu- ja tallennusrajapinnat on erikseen varmistettu.
import { main } from "./export-atlas-statistics.mjs";
console.log("Vanha kokonaisvienti: päivitetään vain Turso-tilastot; muut JSON-tiedostot säilyvät.");
main().catch(e=>{console.error("Turso-tilastovienti epäonnistui:",e.message);process.exitCode=1});
