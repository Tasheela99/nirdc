import { FC } from "react";
import WhoAreYou from "./UserWhoAreYouPage.tsx";

const MainPageScreen: FC = () => {
  return (
    <section className="flex-1 flex flex-col">
      <WhoAreYou />
    </section>
  );
};

export default MainPageScreen;
