/*
 * GENERATED from haven.template.yaml by @resumekit/react's template compiler.
 * Do not edit: change the description and run the package's
 * `generate-templates` script. `check-templates` fails when they disagree.
 */
import type { ResumeObject } from '@resumekit/schema';
import { useDocumentStyle } from '../../presentation-context.js';
import { useAuthoring } from '../../collections/authoring-context.js';
import { EditableText } from '../../nodes/EditableText.js';
import { EditableBulletList } from '../../nodes/EditableBulletList.js';
import { CustomSections } from '../../nodes/CustomSections.js';
import { Collection } from '../../collections/Collection.js';
import { DocumentSection } from '../../kit/DocumentSection.js';
import { DescribedEntries } from '../../kit/DescribedEntries.js';
import { LanguageList } from '../../kit/LanguageList.js';
import { GridSkillGroup } from '../../kit/GridSkillGroup.js';
import { Avatar } from '../../kit/Avatar.js';
import { useContactLines } from '../../kit/contact.js';
import {
  documentStyle,
  documentStyleAttributes,
} from '../../kit/documentStyle.js';
import { Heading } from '../../kit/Heading.js';
import { LinkField } from '../../nodes/LinkField.js';
import {
  HavenCustomEntry,
  HavenEducationEntry,
  HavenExperienceEntry,
} from './entries.js';
import '../../kit/layout.css';
import '../../kit/contact-icons.css';
import './haven.css';
import { useEditorText, useDocumentText } from '../../i18n/index.js';

export interface HavenDocumentProps {
  resume: ResumeObject;
}

export function HavenDocument({ resume }: HavenDocumentProps) {
  const { placeholder } = useEditorText();
  const doc = useDocumentText();
  const style = useDocumentStyle();
  const authoring = useAuthoring() !== null;

  const contact = useContactLines(
    resume.contact,
    ['phone', 'email', 'location'],
    authoring,
  );

  return (
    <article
      className="tpl-haven"
      style={documentStyle('hv', style)}
      {...documentStyleAttributes(style)}
      aria-label={doc.t.resume}
      lang={doc.locale}
    >
      <div className="tpl-haven__body tpl-sheet-tall" data-layout="row">
        <div className="tpl-haven__main" data-flow>
          <header className="tpl-haven__head" data-block>
            <Heading level={1} className="tpl-haven__name">
              <EditableText path="name" value={resume.name} />
            </Heading>

            {(resume.headline || authoring) && (
              <p className="tpl-haven__headline">
                <EditableText
                  path="headline"
                  value={resume.headline ?? ''}
                  placeholder={placeholder('headline')}
                />
              </p>
            )}
          </header>

          {(resume.summary || authoring) && (
            <DocumentSection
              id="summary"
              heading={resume.section_headings?.summary}
              title={doc.t.sections.summary}
              className="tpl-haven__section"
              headingClassName="tpl-haven__heading"
            >
              <p className="tpl-haven__prose" data-block>
                <EditableText
                  path="summary"
                  value={resume.summary ?? ''}
                  placeholder={placeholder('summary')}
                  multiline
                />
              </p>
            </DocumentSection>
          )}

          {(resume.experience.length > 0 || authoring) && (
            <DocumentSection
              id="experience"
              heading={resume.section_headings?.experience}
              title={doc.t.sections.experience}
              className="tpl-haven__section"
              headingClassName="tpl-haven__heading"
            >
              <Collection section="experience" items={resume.experience}>
                {({ item, path, chrome, itemProps }) => (
                  <HavenExperienceEntry
                    item={item}
                    path={path}
                    chrome={chrome}
                    itemProps={itemProps}
                  />
                )}
              </Collection>
            </DocumentSection>
          )}

          {(resume.education.length > 0 || authoring) && (
            <DocumentSection
              id="education"
              heading={resume.section_headings?.education}
              title={doc.t.sections.education}
              className="tpl-haven__section"
              headingClassName="tpl-haven__heading"
            >
              <Collection section="education" items={resume.education}>
                {({ item, path, chrome, itemProps }) => (
                  <HavenEducationEntry
                    item={item}
                    path={path}
                    chrome={chrome}
                    itemProps={itemProps}
                  />
                )}
              </Collection>
            </DocumentSection>
          )}

          <CustomSections
            sections={resume.custom_sections}
            sectionClass="tpl-haven__section"
            headingClass="tpl-haven__heading"
            Entry={HavenCustomEntry}
          />
        </div>

        <aside className="tpl-haven__aside" data-flow>
          <Avatar name={resume.name} className="tpl-haven__avatar" />

          {(contact.length > 0 || resume.links.length > 0 || authoring) && (
            <div className="tpl-haven__contact tpl-contact-icons">
              {contact.map(({ field, path, value, placeholder }) => (
                <p
                  key={path}
                  className={`tpl-haven__contact-item tpl-contact--${field}`}
                >
                  <EditableText
                    path={path}
                    value={value}
                    placeholder={placeholder}
                  />
                </p>
              ))}
              <Collection
                section="links"
                items={resume.links}
                gap={false}
                emptyAdd="inline"
              >
                {({ item, path, chrome, itemProps, justAdded }) => (
                  <p className="tpl-haven__contact-item tpl-contact--link">
                    <span {...itemProps}>
                      {chrome}
                      <LinkField
                        item={item}
                        path={path}
                        justAdded={justAdded}
                      />
                    </span>
                  </p>
                )}
              </Collection>
            </div>
          )}

          {(resume.skills.length > 0 || authoring) && (
            <DocumentSection
              id="skills"
              heading={resume.section_headings?.skills}
              title={doc.t.sections.skills}
              className="tpl-haven__section"
              headingClassName="tpl-haven__heading"
            >
              <div className="tpl-skill-grid">
                <Collection section="skills" items={resume.skills}>
                  {({ item, path, chrome, itemProps }) => (
                    <GridSkillGroup
                      item={item}
                      path={path}
                      chrome={chrome}
                      itemProps={itemProps}
                    />
                  )}
                </Collection>
              </div>
            </DocumentSection>
          )}

          {resume.certifications.length > 0 && (
            <DocumentSection
              id="certifications"
              heading={resume.section_headings?.certifications}
              title={doc.t.sections.certifications}
              className="tpl-haven__section"
              headingClassName="tpl-haven__heading"
            >
              <div data-block data-split>
                <EditableBulletList
                  path="certifications"
                  items={resume.certifications}
                  placeholder={placeholder('certification')}
                />
              </div>
            </DocumentSection>
          )}

          <LanguageList
            items={resume.languages}
            heading={resume.section_headings?.languages}
            className="tpl-haven__section"
            headingClassName="tpl-haven__heading"
            rowClassName="tpl-haven__language"
          />

          <DescribedEntries
            id="achievements"
            heading={resume.section_headings?.achievements}
            title={doc.t.sections.achievements}
            className="tpl-haven__section"
            headingClassName="tpl-haven__heading"
            items={resume.achievements}
            entryClassName="tpl-haven__described"
          />

          <DescribedEntries
            id="courses"
            heading={resume.section_headings?.courses}
            title={doc.t.sections.courses}
            className="tpl-haven__section"
            headingClassName="tpl-haven__heading"
            items={resume.courses}
            entryClassName="tpl-haven__described"
          />

          <DescribedEntries
            id="passions"
            heading={resume.section_headings?.passions}
            title={doc.t.sections.interests}
            className="tpl-haven__section"
            headingClassName="tpl-haven__heading"
            items={resume.passions}
            entryClassName="tpl-haven__described"
          />
        </aside>
      </div>
    </article>
  );
}
