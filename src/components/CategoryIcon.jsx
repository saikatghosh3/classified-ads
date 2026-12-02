import { FaCar, FaWrench, FaBuilding, FaHome, FaUsers, FaPaw, FaBriefcase, FaShoppingCart } from "react-icons/fa";

const iconMap = {
  car: FaCar,
  wrench: FaWrench,
  building: FaBuilding,
  home: FaHome,
  people: FaUsers,
  paw: FaPaw,
  briefcase: FaBriefcase,
  cart: FaShoppingCart
};

const colorMap = {
  green: "bg-[var(--cat-green)]",
  orange: "bg-[var(--color-orange)]",
  blue: "bg-[var(--cat-blue)]",
  cyan: "bg-[var(--cat-cyan)]"
};

export default function CategoryIcon({ icon, color, compact = false, home = false }) {
  const Icon = iconMap[icon] ?? FaCar;

  return (
    <span
      className={`shrink-0 rounded-full inline-flex items-center justify-center text-[var(--text-header)] font-bold ${
        compact ? "w-12 h-12 text-[24px]" : "w-[53px] h-[53px] text-[29px]"
      } ${home && !compact ? "max-[900px]:w-[70px] max-[900px]:h-[70px] max-[900px]:text-[34px]" : ""} ${
        colorMap[color] ?? ""
      }`}
    >
      <Icon aria-hidden="true" />
    </span>
  );
}
