import { useState } from "react";
import { Icon } from "../components";
import Dialog from "../components/Dialog";
import { STUDY_RESOURCES, YOUTUBE_RESOURCES } from "../constants";
import { useCustomResources } from "../hooks";

function Links({ items, remove }) {
  return items.map((r) => (
    <div key={r.id || r.name} className="row resource">
      <a href={r.channelUrl || r.url} target="_blank" rel="noopener noreferrer">
        <span className="row">
          {r.name}
          <Icon name="external" />
        </span>
        <span className="secondary">{r.desc}</span>
      </a>
      {remove && (
        <button
          className="neutral"
          onClick={() => {
            if (window.confirm("Remove " + r.name + " from resources?")) remove(r.id);
          }}
        >
          <Icon name="trash" />
          Remove
        </button>
      )}
    </div>
  ));
}

export default function ResourcesPage() {
  const { resources, addResource, removeResource } = useCustomResources();
  const [open, setOpen] = useState(false);
  function add(e) {
    e.preventDefault();
    const { title, url, description } = e.currentTarget.elements;
    try {
      const address = new URL(/^https?:\/\//i.test(url.value) ? url.value : "https://" + url.value);
      addResource({ name: title.value, url: address.href, desc: description.value });
      setOpen(false);
    } catch {
      url.setCustomValidity("Enter a website address.");
      url.reportValidity();
    }
  }
  return (
    <>
      <h1>Study resources</h1>
      <div className="row spread wrap">
        <h2>Your resources</h2>
        <button className="text-link" onClick={() => setOpen(true)}>
          Add resource
        </button>
      </div>
      <Links items={resources} remove={removeResource} />
      <section>
        <h2>Study tools</h2>
        <Links items={STUDY_RESOURCES} />
      </section>
      <section>
        <h2>YouTube channels</h2>
        <Links items={YOUTUBE_RESOURCES} />
      </section>
      {open && (
        <Dialog
          title="Add resource"
          onClose={() => setOpen(false)}
          actions={
            <button className="primary" form="resource">
              Save resource
            </button>
          }
        >
          <form id="resource" onSubmit={add}>
            <label>
              Name (required)
              <input name="title" pattern=".*\S.*" required data-initial />
            </label>
            <label>
              Website (required)
              <input
                name="url"
                inputMode="url"
                required
                onChange={(e) => e.target.setCustomValidity("")}
              />
            </label>
            <label>
              Description (optional)
              <input name="description" />
            </label>
          </form>
        </Dialog>
      )}
    </>
  );
}
