import { writeFile } from "../runtime";

export const writeOutput = async (content: string, outputPath?: string) => {
  if (outputPath) {
    await writeFile(outputPath, content);
    console.error(`Written to ${outputPath}`);
  } else {
    console.log(content);
  }
};
