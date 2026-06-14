// import StatCard      from "./StatCard";
// import BranchRow     from "./BranchRow";
// import SchemeRow     from "./SchemeRow";
// import ProductRow    from "./ProductRow";
// import SalesChart    from "./SalesChart";
// import GoldSilverRate from "./Goldsilverrate";

// export default function DashboardPage() {
//   return (
//     <div className="flex flex-col gap-6">

//       {/* Greeting */}
//       <div>
//         <h1 className="text-xl font-bold text-[#08060d]">Good Morning, Rajon hnhunj</h1>
//         <p className="text-sm text-[#6b6375] mt-0.5">
//           {new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
//           {" · "}Here's your store overview
//         </p>
//       </div>

//       {/* Stat Cards */}
//       <StatCard />

//       {/* Main Grid */}
//       <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
//         <div className="xl:col-span-2">
//           <BranchRow />
//         </div>
//         <div className="flex flex-col gap-5">
//           <GoldSilverRate />
//           <SchemeRow />
//         </div>
//       </div>

//       {/* Bottom Grid */}
//       <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
//         <div className="xl:col-span-2">
//           <SalesChart />
//         </div>
//         <ProductRow />
//       </div>

//     </div>
//   );
// }