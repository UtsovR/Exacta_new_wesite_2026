import {
  Badge,
  Button,
  Dialog,
  IconButton,
  StarRating,
  StatusBadge,
  TableShell,
  Tabs,
  Toast
} from "@/components/ui";
import { ArrowRight, Search, X } from "@/components/ui/icons";
import { Checkbox, FormField, Input, Select, Textarea } from "@/components/forms";
import { SectionHeading } from "@/components/public";

export function ComponentFixtures() {
  return (
    <main>
      <SectionHeading
        actions={<Button trailingIcon={<ArrowRight />}>Start a Project</Button>}
        description="Reusable components are ready for page composition."
        eyebrow="Exacta System"
        title="Shared interface primitives"
      />

      <Button leadingIcon={<Search />} variant="primary">
        Search
      </Button>
      <Button variant="secondary">Secondary</Button>
      <Button variant="dark">Dark surface</Button>
      <IconButton icon={<X />} label="Close panel" />

      <Badge tone="accent">Featured</Badge>
      <StatusBadge tone="success">Published</StatusBadge>
      <StarRating rating={4} />

      <FormField
        hint="Use a business email address."
        id="fixture-name"
        label="Full name"
        required
      >
        <Input
          aria-describedby="fixture-name-hint fixture-name-error"
          id="fixture-name"
          placeholder="Your name"
        />
      </FormField>
      <Textarea aria-label="Message" />
      <Select
        aria-label="Service"
        options={[
          { label: "Website Development", value: "website-development" },
          { label: "Digital Marketing", value: "digital-marketing" }
        ]}
        placeholder="Select service"
      />
      <Checkbox label="I agree to be contacted by Exacta Web Solution." />

      <Dialog open title="Confirm action">
        Dialog content
      </Dialog>

      <Tabs
        ariaLabel="Example tabs"
        items={[
          { content: "First panel", id: "first", label: "First" },
          { content: "Second panel", id: "second", label: "Second" }
        ]}
      />

      <TableShell caption="Example table">
        <thead>
          <tr>
            <th scope="col">Name</th>
            <th scope="col">Status</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Portfolio</td>
            <td>Ready</td>
          </tr>
        </tbody>
      </TableShell>

      <Toast title="Saved" tone="success">
        The update has been saved.
      </Toast>
    </main>
  );
}
