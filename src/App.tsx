import { AddLabelSection } from "./components/AddLabelSection";
import { ConnectionSection } from "./components/ConnectionSection";
import { Header } from "./components/Header";

export function App() {
    return (
        <div className="flex h-full flex-col">
            <Header />
            <main className="flex min-h-0 flex-1 flex-col overflow-y-auto">
                <ConnectionSection />
                <AddLabelSection />
            </main>
        </div>
    );
}
