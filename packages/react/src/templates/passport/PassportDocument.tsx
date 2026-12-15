/*
 * GENERATED from passport.template.yaml by @resumekit/react's template compiler.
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
  PassportCustomEntry,
  PassportEducationEntry,
  PassportExperienceEntry,
} from './entries.js';
import '../../kit/layout.css';
import '../../kit/contact-icons.css';
import './passport.css';
import { useEditorText, useDocumentText } from '../../i18n/index.js';

export interface PassportDocumentProps {
  resume: ResumeObject;
}

export function PassportDocument({ resume }: PassportDocumentProps) {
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
      className="tpl-passport"
      style={documentStyle('pp', style)}
      {...documentStyleAttributes(style)}
      aria-label={doc.t.resume}
      lang={doc.locale}
    >
      <header className="tpl-passport__head" data-block>
        <div className="tpl-passport__data" data-layout="row">
          <Avatar name={resume.name} className="tpl-passport__avatar" />

          <div className="tpl-passport__identity">
            <Heading level={1} className="tpl-passport__name">
              <EditableText path="name" value={resume.name} />
            </Heading>

            {(resume.headline || authoring) && (
              <p className="tpl-passport__headline">
                <EditableText
                  path="headline"
                  value={resume.headline ?? ''}
                  placeholder={placeholder('headline')}
                />
              </p>
            )}

            {(contact.length > 0 || resume.links.length > 0 || authoring) && (
              <p className="tpl-passport__contact tpl-contact-icons">
                {contact.map(({ field, path, value, placeholder }) => (
                  <span
                    key={path}
                    className={`tpl-passport__contact-item tpl-contact--${field}`}
                  >
                    <EditableText
                      path={path}
                      value={value}
                      placeholder={placeholder}
                    />
                  </span>
                ))}
                <Collection
                  section="links"
                  items={resume.links}
                  gap={false}
                  emptyAdd="inline"
                >
                  {({ item, path, chrome, itemProps, justAdded }) => (
                    <span className="tpl-passport__contact-item tpl-contact--link">
                      <span {...itemProps}>
                        {chrome}
                        <LinkField
                          item={item}
                          path={path}
                          justAdded={justAdded}
                        />
                      </span>
                    </span>
                  )}
                </Collection>
              </p>
            )}
          </div>
        </div>
      </header>

      {(resume.summary || authoring) && (
        <DocumentSection
          id="summary"
          heading={resume.section_headings?.summary}
          title={doc.t.sections.summary}
          className="tpl-passport__section"
          headingClassName="tpl-passport__heading"
        >
          <p className="tpl-passport__prose" data-block>
            <EditableText
              path="summary"
              value={resume.summary ?? ''}
              placeholder={placeholder('summary')}
              multiline
            />
          </p>
        </DocumentSection>
      )}

      <LanguageList
        items={resume.languages}
        heading={resume.section_headings?.languages}
        className="tpl-passport__section"
        headingClassName="tpl-passport__heading"
        rowClassName="tpl-passport__language"
      />

      {(resume.experience.length > 0 || authoring) && (
        <DocumentSection
          id="experience"
          heading={resume.section_headings?.experience}
          title={doc.t.sections.experience}
          className="tpl-passport__section"
          headingClassName="tpl-passport__heading"
        >
          <Collection section="experience" items={resume.experience}>
            {({ item, path, chrome, itemProps }) => (
              <PassportExperienceEntry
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
          className="tpl-passport__section"
          headingClassName="tpl-passport__heading"
        >
          <Collection section="education" items={resume.education}>
            {({ item, path, chrome, itemProps }) => (
              <PassportEducationEntry
                item={item}
                path={path}
                chrome={chrome}
                itemProps={itemProps}
              />
            )}
          </Collection>
        </DocumentSection>
      )}

      {(resume.skills.length > 0 || authoring) && (
        <DocumentSection
          id="skills"
          heading={resume.section_headings?.skills}
          title={doc.t.sections.skills}
          className="tpl-passport__section"
          headingClassName="tpl-passport__heading"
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

      {(resume.certifications.length > 0 || authoring) && (
        <DocumentSection
          id="certifications"
          heading={resume.section_headings?.certifications}
          title={doc.t.sections.certifications}
          className="tpl-passport__section"
          headingClassName="tpl-passport__heading"
        >
          <div className="tpl-passport__listed" data-block data-split>
            <EditableBulletList
              path="certifications"
              items={resume.certifications}
              placeholder={placeholder('certification')}
            />
          </div>
        </DocumentSection>
      )}

      <DescribedEntries
        id="achievements"
        heading={resume.section_headings?.achievements}
        title={doc.t.sections.achievements}
        className="tpl-passport__section"
        headingClassName="tpl-passport__heading"
        items={resume.achievements}
        entryClassName="tpl-passport__described"
      />

      <DescribedEntries
        id="courses"
        heading={resume.section_headings?.courses}
        title={doc.t.sections.courses}
        className="tpl-passport__section"
        headingClassName="tpl-passport__heading"
        items={resume.courses}
        entryClassName="tpl-passport__described"
      />

      <DescribedEntries
        id="passions"
        heading={resume.section_headings?.passions}
        title={doc.t.sections.interests}
        className="tpl-passport__section"
        headingClassName="tpl-passport__heading"
        items={resume.passions}
        entryClassName="tpl-passport__described"
      />

      <CustomSections
        sections={resume.custom_sections}
        sectionClass="tpl-passport__section"
        headingClass="tpl-passport__heading"
        Entry={PassportCustomEntry}
      />
    </article>
  );
}
