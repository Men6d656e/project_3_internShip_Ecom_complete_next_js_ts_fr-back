export default function AuthLaout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <div className="h-screen flex w-full justify-center items-center">{children}</div>;
}
