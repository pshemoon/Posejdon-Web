import { expect, test } from "@playwright/test";
import JSZip from "jszip";
import { readFile } from "node:fs/promises";

const project = {
  name: "Dane testowe",
  locations: [
    {
      id: "building-a",
      city: "Miejscowość testowa",
      address: "Budynek A",
      apartments: [
        { id: "4", number: "4", completed: true, installed: 2, planned: 2 },
        { id: "5", number: "5", completed: false, installed: 0, planned: 1 },
      ],
    },
    { id: "building-b", city: "Miejscowość testowa", address: "Budynek B", apartments: [] },
  ],
  documents: [
    { file: "lokal-4.pdf", kind: "protocol", locationId: "building-a", apartmentId: "4" },
    { file: "budynek-a.pdf", kind: "photoReport", locationId: "building-a" },
    { file: "budynek-b.pdf", kind: "protocol", locationId: "building-b" },
  ],
};

// A valid one-page PDF generated for the test. No real project data.
function testPdf() {
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 200 200] /Contents 4 0 R >>",
    "<< /Length 0 >>\nstream\nendstream",
  ];
  let pdf = "%PDF-1.4\n";
  const offsets = objects.map((body, index) => {
    const offset = pdf.length;
    pdf += `${index + 1} 0 obj\n${body}\nendobj\n`;
    return offset.toString().padStart(10, "0") + " 00000 n \n";
  });
  const start = pdf.length;
  pdf += `xref\n0 5\n0000000000 65535 f \n${offsets.join("")}trailer\n<< /Size 5 /Root 1 0 R >>\nstartxref\n${start}\n%%EOF\n`;
  return Buffer.from(pdf);
}

test("supervisor opens an apartment and downloads only files from the chosen building", async ({ page }) => {
  const pdf = testPdf();
  await page.route("**/demo-data/project.json", route => route.fulfill({ json: project }));
  await page.route("**/demo-data/files/*.pdf", route => route.fulfill({ contentType: "application/pdf", body: pdf }));

  await page.goto("/Posejdon-Web/demo/");
  await expect(page.getByText("Dane testowe", { exact: true })).toBeVisible();
  await page.getByRole("link", { name: "Lokalizacje", exact: true }).click();
  await page.getByRole("button", { name: "Miejscowość testowa, Budynek A", exact: true }).click();

  const apartment = page.getByRole("button", { name: "Lokal 4", exact: true });
  await apartment.click();
  await expect(page.getByRole("complementary", { name: "Lokal 4" }))
    .toContainText("Wymienione urządzenia: 2 / 2");
  await page.getByRole("button", { name: "Zamknij szczegóły" }).click();
  await expect(apartment).toBeFocused();
  await apartment.click();
  await page.getByRole("link", { name: "Pobierz dokumenty lokalu" }).click();
  await expect(page.getByLabel("Lokalizacja")).toHaveValue("building-a");
  await expect(page.getByRole("combobox", { name: "Lokal", exact: true })).toHaveValue("4");

  await page.getByRole("checkbox", { name: "Protokoły PDF" }).check();
  const file = page.waitForEvent("download");
  await page.getByRole("button", { name: "Pobierz wybrane" }).click();
  const single = await file;
  expect(single.suggestedFilename()).toBe("lokal-4.pdf");
  expect(await readFile(await single.path())).toEqual(pdf);

  await page.getByRole("link", { name: "Lokalizacje", exact: true }).click();
  await expect(page.getByRole("complementary", { name: "Lokal 4" })).toBeVisible();
  await page.getByRole("link", { name: "Pobierz dokumenty budynku" }).click();
  await expect(page.getByLabel("Lokalizacja")).toHaveValue("building-a");
  await expect(page.getByRole("combobox", { name: "Lokal", exact: true })).toHaveValue("");
  await page.getByRole("checkbox", { name: "Protokoły PDF" }).check();
  await page.getByRole("checkbox", { name: "Raport ze zdjęciami" }).check();
  const zip = page.waitForEvent("download");
  await page.getByRole("button", { name: "Pobierz wybrane" }).click();
  const archive = await zip;
  expect(archive.suggestedFilename()).toBe("Posejdon-dokumenty.zip");
  const content = await JSZip.loadAsync(await readFile(await archive.path()));
  expect(Object.keys(content.files).sort()).toEqual(["budynek-a.pdf", "lokal-4.pdf"]);
  expect(await content.file("budynek-a.pdf")?.async("nodebuffer")).toEqual(pdf);
});

test("demo without published data shows documentation instead of inactive controls", async ({ page }) => {
  await page.route("**/demo-data/project.json", route => route.fulfill({ json: null }));
  await page.goto("/Posejdon-Web/demo/#dokumenty-demo");
  await expect(page.getByRole("status")).toContainText("Zanonimizowana realizacja");
  await expect(page.getByRole("navigation", { name: "Menu projektu" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Pobierz wybrane" })).toHaveCount(0);
  await page.getByRole("link", { name: "Zobacz dokumentację HydroMont" }).click();
  await expect(page.getByRole("heading", { name: "Dane do odbioru i rozliczenia" })).toBeVisible();
  await page.getByText("Obmiar Excel", { exact: true }).click();
  await expect(page.getByText(/Zestawienie dla lokalizacji z datami wykonania/)).toBeVisible();
});

test("published realization displays the recorded exchanges and offers its summary", async ({ page }) => {
  await page.goto("/Posejdon-Web/");
  await page.getByRole("link", { name: "Wypróbuj demo", exact: true }).click();
  await expect(page.getByText("Zanonimizowana realizacja HydroMont", { exact: true })).toBeVisible();
  await expect(page.getByText(/Lokale w obmiarze/)).toBeVisible();
  await expect(page.getByText(/Do wymiany/)).toHaveCount(0);

  await page.getByRole("link", { name: "Lokalizacje", exact: true }).click();
  await page.getByRole("button", { name: "Lokalizacja zanonimizowana, Budynek A" }).click();
  await expect(page.getByRole("button", { name: "Lokal 20", exact: true })).toBeVisible();
  await page.getByRole("link", { name: "Pobierz dokumenty budynku" }).click();
  await page.getByRole("checkbox", { name: "Zestawienie wymian" }).check();

  const pending = page.waitForEvent("download");
  await page.getByRole("button", { name: "Pobierz wybrane" }).click();
  const download = await pending;
  expect(download.suggestedFilename()).toBe("zestawienie-wymian.html");
  const document = await readFile(await download.path(), "utf8");
  expect(document).toContain("Razem (20 lokali)");
  expect(document).toContain("<td>40</td>");
});
