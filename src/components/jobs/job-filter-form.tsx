import { Filter, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import type { JobFilters } from "@/lib/jobs/filters";

type Options = {
  skills: Array<{ name: string; slug: string }>;
  companies: Array<{ name: string; slug: string }>;
  industries: string[];
};

export function JobFilterForm({
  filters,
  options,
}: {
  filters: JobFilters;
  options: Options;
}) {
  return (
    <form
      action="/jobs"
      className="rounded-[12px] border border-stone-200 bg-[#fffdf9] p-4 shadow-sm"
    >
      <div className="mb-4 flex items-center gap-2 font-semibold">
        <Filter className="size-4 text-teal-800" /> Refine results
      </div>
      <div className="space-y-4">
        <label className="block text-xs font-semibold text-stone-600">
          Keywords
          <Input
            className="mt-1.5"
            defaultValue={filters.q}
            name="q"
            placeholder="Role, skill or company"
          />
        </label>
        <label className="block text-xs font-semibold text-stone-600">
          Location
          <Input
            className="mt-1.5"
            defaultValue={filters.location}
            name="location"
            placeholder="City or country"
          />
        </label>
        <fieldset>
          <legend className="mb-2 text-xs font-semibold text-stone-600">
            Work mode
          </legend>
          {[
            ["remote", "Remote"],
            ["hybrid", "Hybrid"],
            ["on_site", "On-site"],
          ].map(([value, label]) => (
            <label className="mb-2 flex items-center gap-2 text-sm" key={value}>
              <input
                defaultChecked={filters.workModes.includes(
                  value as JobFilters["workModes"][number],
                )}
                name="workMode"
                type="checkbox"
                value={value}
              />
              {label}
            </label>
          ))}
        </fieldset>
        <label className="block text-xs font-semibold text-stone-600">
          Employment
          <Select
            className="mt-1.5"
            defaultValue={filters.employmentTypes[0] ?? ""}
            name="employmentType"
          >
            <option value="">Any type</option>
            <option value="full_time">Full-time</option>
            <option value="part_time">Part-time</option>
            <option value="contract">Contract</option>
            <option value="temporary">Temporary</option>
            <option value="internship">Internship</option>
          </Select>
        </label>
        <div className="grid grid-cols-[1fr_90px] gap-2">
          <label className="block text-xs font-semibold text-stone-600">
            Minimum salary
            <Input
              className="mt-1.5"
              defaultValue={filters.salaryMin}
              min={0}
              name="salaryMin"
              type="number"
            />
          </label>
          <label className="block text-xs font-semibold text-stone-600">
            Currency
            <Select
              className="mt-1.5"
              defaultValue={filters.currency ?? "EUR"}
              name="currency"
            >
              <option>EUR</option>
              <option>GBP</option>
              <option>CHF</option>
            </Select>
          </label>
        </div>
        <label className="block text-xs font-semibold text-stone-600">
          Experience
          <Select
            className="mt-1.5"
            defaultValue={filters.experienceLevels[0] ?? ""}
            name="experience"
          >
            <option value="">Any level</option>
            <option value="entry">Entry</option>
            <option value="mid">Mid-level</option>
            <option value="senior">Senior</option>
            <option value="lead">Lead</option>
            <option value="executive">Executive</option>
          </Select>
        </label>
        <label className="block text-xs font-semibold text-stone-600">
          Industry
          <Select
            className="mt-1.5"
            defaultValue={filters.industries[0] ?? ""}
            name="industry"
          >
            <option value="">All industries</option>
            {options.industries.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </Select>
        </label>
        <label className="block text-xs font-semibold text-stone-600">
          Skill
          <Select
            className="mt-1.5"
            defaultValue={filters.skills[0] ?? ""}
            name="skills"
          >
            <option value="">Any skill</option>
            {options.skills.map((item) => (
              <option key={item.slug} value={item.slug}>
                {item.name}
              </option>
            ))}
          </Select>
        </label>
        <label className="block text-xs font-semibold text-stone-600">
          Date posted
          <Select
            className="mt-1.5"
            defaultValue={filters.postedWithin ?? ""}
            name="postedWithin"
          >
            <option value="">Any time</option>
            <option value="1">Past 24 hours</option>
            <option value="7">Past week</option>
            <option value="30">Past month</option>
          </Select>
        </label>
        <label className="block text-xs font-semibold text-stone-600">
          Company
          <Select
            className="mt-1.5"
            defaultValue={filters.company ?? ""}
            name="company"
          >
            <option value="">All companies</option>
            {options.companies.map((item) => (
              <option key={item.slug} value={item.slug}>
                {item.name}
              </option>
            ))}
          </Select>
        </label>
        <input name="sort" type="hidden" value={filters.sort} />
        <Button className="w-full" type="submit">
          <Search className="size-4" /> Search jobs
        </Button>
      </div>
    </form>
  );
}
