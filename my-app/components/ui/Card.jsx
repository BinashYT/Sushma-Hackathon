export default function Card({ children, className = "", as: Component = "article" }) {
  return (
    <Component className={`card-lift rounded-[20px] border border-[#E8DED5] bg-white p-5 shadow-[0_6px_22px_rgba(72,58,45,.05)] ${className}`}>
      {children}
    </Component>
  );
}
