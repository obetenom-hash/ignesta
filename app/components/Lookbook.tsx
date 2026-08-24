import Image from "next/image";

const GALLERY_IDS = [
  "014d998d-c398-4626-bef6-4462decbf535",
  "07a0f10e-9ab3-46d5-8210-2c27b055ec3c",
  "0a5e22a3-a284-416a-9fca-88d5a9553dd6",
  "1278a72f-dae9-413d-b8a8-025e119d65de",
  "198e0d69-3406-4319-991b-3056bc6f0be0",
  "2681d5b6-aea1-4b73-8363-80c647e4a649",
  "29fe47d6-d1c4-4852-8d6a-16688c37178b",
  "309a6006-bf73-4ba5-92db-4dc172948bc4",
  "49ea09ef-c7fa-4fdc-8675-a55a05798695",
  "4fe3a392-2c49-4a79-b117-ee8f2ec1acd1",
  "5a2f295a-fb68-44a3-91af-f665e81fbacf",
  "5acbf46d-8082-4888-9ab4-7afd53e7fa2f",
  "6f22226a-f728-4a48-a071-36a650eadda8",
  "84aadd0a-78ac-42b5-81d8-0d35d48f025a",
  "86cd8293-1213-4074-8f34-ae2f084d3ca4",
  "8d2fb7b1-c28f-4ffe-8d3f-da82691c094a",
  "9102b261-5c7d-4714-9b06-1fb5b4293bd5",
  "95c043b6-150c-479e-aa7f-46a5330dac7f",
  "98e7cf47-7455-4c09-93e1-6943cd3fec36",
  "a082a581-f549-484a-935d-22befd36db7e",
  "b429be1a-4de0-4f9d-8b85-8a8a01c7fe34",
  "d62106b8-013e-491b-b965-81dbc039d7d4",
  "e128ea74-3ac3-4f0d-ab6f-f2c67a9e46ce",
  "ef8c74f0-fbe0-42a8-b138-4ca5d351f264",
  "ff499e3c-5c92-4375-a3ed-af4f33b25130",
];

export function Lookbook() {
  return (
    <section id="gallery" className="scroll-mt-20 bg-black py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs tracking-[0.3em] text-white/50 uppercase">
            Lookbook
          </span>
          <h2 className="mt-4 font-serif text-3xl text-white sm:text-4xl">
            Styles We Love to Create
          </h2>
        </div>

        <div className="mt-16 grid grid-cols-3 gap-2 sm:grid-cols-4 sm:gap-3 lg:grid-cols-5">
          {GALLERY_IDS.map((id) => (
            <div key={id} className="group relative aspect-square overflow-hidden">
              <Image
                src={`/gallery/${id}.webp`}
                alt="Ignesta client hairstyle"
                fill
                sizes="(min-width: 1024px) 20vw, (min-width: 640px) 25vw, 33vw"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-110"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
