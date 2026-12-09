import { fetch } from "expo/fetch";
import { useEffect, useState } from "react";
import { Button, Platform, ScrollView, Text } from "react-native";

// Android emulator reaches the host at 10.0.2.2, iOS simulator at localhost.
const host = Platform.OS === "android" ? "10.0.2.2" : "localhost";
const DROPPED_BODY = `http://${host}:3000/`;
const DROPPED_LENGTH = `http://${host}:3000/length`;
const NO_SERVER = `http://${host}:3999/`;

function describe(label: string, error: unknown) {
  const e = error as Error;
  return [
    `${label}:`,
    `  name: ${e?.name}`,
    `  message: ${e?.message}`,
    `  instanceof TypeError: ${error instanceof TypeError}`,
    `  message starts with "fetch failed": ${String(e?.message).startsWith("fetch failed")}`,
  ].join("\n");
}

async function run(label: string, read: () => Promise<unknown>) {
  try {
    await read();
    return `${label}: resolved (unexpected)`;
  } catch (error) {
    return describe(label, error);
  }
}

export default function App() {
  const [output, setOutput] = useState("");
  const start = async () => {
    const results = [
      await run("1. request fails (no server)", () => fetch(NO_SERVER)),
      await run("2. body fails, read with text()", async () =>
        (await fetch(DROPPED_BODY)).text(),
      ),
      await run("3. body fails, read with the stream", async () => {
        const reader = (await fetch(DROPPED_BODY)).body!.getReader();
        while (!(await reader.read()).done);
      }),
      await run("4. declared length not met, read with text()", async () =>
        (await fetch(DROPPED_LENGTH)).text(),
      ),
      await run("5. declared length not met, read with the stream", async () => {
        const reader = (await fetch(DROPPED_LENGTH)).body!.getReader();
        while (!(await reader.read()).done);
      }),
    ];
    const text = results.join("\n\n");
    console.log(`expo/fetch rejections\n${text}`);
    setOutput(text);
  };
  useEffect(() => {
    start();
  }, []);
  return (
    <ScrollView contentContainerStyle={{ padding: 24, paddingTop: 80 }}>
      <Button title="Run" onPress={start} />
      <Text selectable style={{ fontFamily: "monospace", marginTop: 16 }}>
        {output}
      </Text>
    </ScrollView>
  );
}
