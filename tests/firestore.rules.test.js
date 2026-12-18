
const fs = require("fs");
const path = require("path");
const {
  initializeTestEnvironment,
  assertFails,
  assertSucceeds
} = require("@firebase/rules-unit-testing");

const {
  doc,
  getDoc,
  setDoc
} = require("firebase/firestore");

const PROJECT_ID = "eduquizhub-security-tests";

let testEnv;

before(async function () {
  testEnv = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: {
      rules: fs.readFileSync(
        path.resolve(__dirname, "../firestore.rules"),
        "utf8"
      )
    }
  });
});

beforeEach(async function () {
  await testEnv.clearFirestore();

  await testEnv.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore();

    await setDoc(doc(db, "schools/schoolA123456"), {
      name: "School A",
      status: "active"
    });

    await setDoc(doc(db, "schools/schoolB123456"), {
      name: "School B",
      status: "active"
    });

    await setDoc(doc(db, "eqhClasses/classA"), {
      schoolId: "schoolA123456",
      createdBy: "teacherA",
      name: "Mathematics",
      subject: "Mathematics"
    });

    await setDoc(doc(db, "eqhClasses/classB"), {
      schoolId: "schoolB123456",
      createdBy: "teacherB",
      name: "Science",
      subject: "Science"
    });

    await setDoc(doc(db, "students/studentA"), {
      uid: "studentA",
      email: "studentA@example.com",
      displayName: "Student A",
      className: "JSS 1",
      schoolId: "schoolA123456",
      accountType: "student"
    });
  });
});

after(async function () {
  await testEnv.cleanup();
});

describe("EduQuizHub Firestore Security", function () {

  it("blocks unauthenticated access to school classes", async function () {
    const db = testEnv.unauthenticatedContext().firestore();

    await assertFails(
      getDoc(doc(db, "eqhClasses/classA"))
    );
  });

  it("allows a student to read their own profile", async function () {
    const db = testEnv.authenticatedContext("studentA", {
      role: "student",
      schoolId: "schoolA123456"
    }).firestore();

    await assertSucceeds(
      getDoc(doc(db, "students/studentA"))
    );
  });

  it("prevents a student from reading another student's profile", async function () {
    const db = testEnv.authenticatedContext("studentB", {
      role: "student",
      schoolId: "schoolA123456"
    }).firestore();

    await assertFails(
      getDoc(doc(db, "students/studentA"))
    );
  });

  it("allows a student to read their own school's class", async function () {
    const db = testEnv.authenticatedContext("studentA", {
      role: "student",
      schoolId: "schoolA123456"
    }).firestore();

    await assertSucceeds(
      getDoc(doc(db, "eqhClasses/classA"))
    );
  });

  it("blocks a student from reading another school's class", async function () {
    const db = testEnv.authenticatedContext("studentA", {
      role: "student",
      schoolId: "schoolA123456"
    }).firestore();

    await assertFails(
      getDoc(doc(db, "eqhClasses/classB"))
    );
  });

  it("blocks students from creating classes", async function () {
    const db = testEnv.authenticatedContext("studentA", {
      role: "student",
      schoolId: "schoolA123456"
    }).firestore();

    await assertFails(
      setDoc(doc(db, "eqhClasses/newClass"), {
        schoolId: "schoolA123456",
        createdBy: "studentA",
        name: "Unauthorised class",
        subject: "Mathematics"
      })
    );
  });

  it("allows a teacher to create a class in their own school", async function () {
    const db = testEnv.authenticatedContext("teacherA", {
      role: "teacher",
      schoolId: "schoolA123456"
    }).firestore();

    await assertSucceeds(
      setDoc(doc(db, "eqhClasses/newClass"), {
        schoolId: "schoolA123456",
        createdBy: "teacherA",
        name: "JSS 2",
        subject: "Mathematics"
      })
    );
  });

  it("blocks a teacher from creating a class for another school", async function () {
    const db = testEnv.authenticatedContext("teacherA", {
      role: "teacher",
      schoolId: "schoolA123456"
    }).firestore();

    await assertFails(
      setDoc(doc(db, "eqhClasses/foreignClass"), {
        schoolId: "schoolB123456",
        createdBy: "teacherA",
        name: "Foreign class",
        subject: "Science"
      })
    );
  });

  it("prevents students from assigning themselves trusted roles", async function () {
    const db = testEnv.authenticatedContext("studentA", {
      role: "student",
      schoolId: "schoolA123456"
    }).firestore();

    await assertFails(
      setDoc(doc(db, "userRoles/studentA"), {
        uid: "studentA",
        role: "schooladmin",
        schoolId: "schoolA123456",
        status: "approved"
      })
    );
  });

});
