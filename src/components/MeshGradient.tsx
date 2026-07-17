export default function MeshGradient() {
  return (
    <div className="fixed inset-0 z-[-1] overflow-hidden pointer-events-none bg-[#fdfbf7]">
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-[#FF9A9E] rounded-full mix-blend-multiply filter blur-[100px] opacity-40 animate-blob" />
      <div className="absolute top-[20%] right-[-10%] w-[60%] h-[60%] bg-[#FECFEF] rounded-full mix-blend-multiply filter blur-[120px] opacity-40 animate-blob animation-delay-2000" />
      <div className="absolute bottom-[-20%] left-[20%] w-[50%] h-[50%] bg-[#FCE38A] rounded-full mix-blend-multiply filter blur-[120px] opacity-40 animate-blob animation-delay-4000" />
      <div className="absolute bottom-[10%] right-[10%] w-[40%] h-[40%] bg-[#F38181] rounded-full mix-blend-multiply filter blur-[100px] opacity-30 animate-blob animation-delay-6000" />
    </div>
  );
}
