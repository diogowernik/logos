"use client";
import { useNavigation } from "@/context/NavigationContext";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { forwardRef, type ComponentProps } from "react";
type Props = Omit<ComponentProps<typeof Link>, "href" | "onNavigate"> & {
  href: string;
};
export const AppLink = forwardRef<HTMLAnchorElement, Props>(
  function AppLink(props, ref) {
    const router = useRouter();
    const navigation = useNavigation();
    return (
      <Link
        {...props}
        ref={ref}
        onNavigate={(event) => {
          if (
            navigation.guard.current?.dirty ||
            navigation.guard.current?.busy
          ) {
            event.preventDefault();
            void navigation.request(() => {
              const method = props.replace ? "replace" : "push";
              if (props.scroll === undefined) router[method](props.href);
              else router[method](props.href, { scroll: props.scroll });
            });
          }
        }}
      />
    );
  },
);
