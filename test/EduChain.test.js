const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("EduChain", function () {
  let eduChain;
  let owner;
  let validator;
  let student;
  let stranger;

  const EXAM_FEE = ethers.parseEther("0.01");

  beforeEach(async function () {
    [owner, validator, student, stranger] = await ethers.getSigners();
    const EduChain = await ethers.getContractFactory("EduChain");
    eduChain = await EduChain.deploy(validator.address);
    await eduChain.waitForDeployment();
  });

  // ── Helpers ──────────────────────────────────────────────────

  async function payFee(signer) {
    await eduChain.connect(signer).payExamFee({ value: EXAM_FEE });
    return await eduChain.getSessionId(signer.address);
  }

  async function signResult(signerWallet, studentAddr, sessionId, score, resultHash) {
    const messageHash = ethers.keccak256(
      ethers.solidityPacked(
        ["address", "uint256", "uint256", "bytes32"],
        [studentAddr, sessionId, score, resultHash]
      )
    );
    return await signerWallet.signMessage(ethers.getBytes(messageHash));
  }

  // ============================================================
  // TEST 1: Happy Path
  // ============================================================
  describe("Happy Path", function () {

    it("Should pay fee and set hasPaid = true", async function () {
      await eduChain.connect(student).payExamFee({ value: EXAM_FEE });
      expect(await eduChain.hasPaid(student.address)).to.equal(true);
    });

    it("Should submit passing result and mint NFT", async function () {
      const sessionId = await payFee(student);
      const score = 85;
      const resultHash = ethers.keccak256(ethers.toUtf8Bytes("result-pass"));
      const tokenURI = "ipfs://QmTest123";
      const signature = await signResult(validator, student.address, sessionId, score, resultHash);

      await expect(
        eduChain.connect(validator).submitResult(
          student.address, sessionId, score, resultHash, signature, tokenURI
        )
      )
        .to.emit(eduChain, "ResultSubmitted")
        .and.to.emit(eduChain, "CertificateMinted");

      // Check certified
      expect(await eduChain.checkCertified(student.address)).to.equal(true);

      // Check NFT ownership
      const tokenId = await eduChain.studentTokenId(student.address);
      expect(await eduChain.ownerOf(tokenId)).to.equal(student.address);

      // Check hasPaid reset
      expect(await eduChain.hasPaid(student.address)).to.equal(false);
    });

    it("Should transfer exam fee to owner", async function () {
      const ownerBefore = await ethers.provider.getBalance(owner.address);
      await eduChain.connect(student).payExamFee({ value: EXAM_FEE });
      const ownerAfter = await ethers.provider.getBalance(owner.address);

      // Owner balance increases by ~EXAM_FEE (minus gas)
      const diff = ownerAfter - ownerBefore;
      expect(diff).to.be.gt(ethers.parseEther("0.009")); // slightly less due to gas
    });

  });

  // ============================================================
  // TEST 2: Failed Validation
  // ============================================================
  describe("Failed Validation", function () {

    it("Should record failed attempt when score < 60", async function () {
      const sessionId = await payFee(student);
      const score = 40;
      const resultHash = ethers.keccak256(ethers.toUtf8Bytes("result-fail"));
      const signature = await signResult(validator, student.address, sessionId, score, resultHash);

      await expect(
        eduChain.connect(validator).submitResult(
          student.address, sessionId, score, resultHash, signature, "ipfs://test"
        )
      ).to.emit(eduChain, "AttemptFailed").withArgs(student.address, 1);

      expect(await eduChain.checkCertified(student.address)).to.equal(false);
      expect(await eduChain.getFailedAttempts(student.address)).to.equal(1);
      expect(await eduChain.hasPaid(student.address)).to.equal(false);
    });

    it("Should revert if student has not paid", async function () {
      const score = 85;
      const resultHash = ethers.keccak256(ethers.toUtf8Bytes("result-nopay"));
      const signature = await signResult(validator, student.address, 999, score, resultHash);

      await expect(
        eduChain.connect(validator).submitResult(
          student.address, 999, score, resultHash, signature, "ipfs://test"
        )
      ).to.be.revertedWith("EduChain: student has not paid");
    });

    it("Should revert if incorrect exam fee amount", async function () {
      await expect(
        eduChain.connect(student).payExamFee({ value: ethers.parseEther("0.005") })
      ).to.be.revertedWith("EduChain: incorrect exam fee");
    });

    it("Should ban student after 3 failed attempts", async function () {
      for (let i = 0; i < 3; i++) {
        const sessionId = await payFee(student);
        const score = 30;
        const resultHash = ethers.keccak256(ethers.toUtf8Bytes(`fail-${i}`));
        const signature = await signResult(validator, student.address, sessionId, score, resultHash);

        await eduChain.connect(validator).submitResult(
          student.address, sessionId, score, resultHash, signature, "ipfs://test"
        );
      }

      expect(await eduChain.isBanned(student.address)).to.equal(true);
    });

    it("Should revert if banned student tries to pay", async function () {
      for (let i = 0; i < 3; i++) {
        const sessionId = await payFee(student);
        const score = 30;
        const resultHash = ethers.keccak256(ethers.toUtf8Bytes(`ban-${i}`));
        const signature = await signResult(validator, student.address, sessionId, score, resultHash);
        await eduChain.connect(validator).submitResult(
          student.address, sessionId, score, resultHash, signature, "ipfs://test"
        );
      }

      await expect(
        eduChain.connect(student).payExamFee({ value: EXAM_FEE })
      ).to.be.revertedWith("EduChain: student is banned");
    });

  });

  // ============================================================
  // TEST 3: Unauthorized Access
  // ============================================================
  describe("Unauthorized Access", function () {

    it("Should revert if caller is not the validator", async function () {
      const sessionId = await payFee(student);
      const score = 85;
      const resultHash = ethers.keccak256(ethers.toUtf8Bytes("unauth"));
      const signature = await signResult(validator, student.address, sessionId, score, resultHash);

      await expect(
        eduChain.connect(stranger).submitResult(
          student.address, sessionId, score, resultHash, signature, "ipfs://test"
        )
      ).to.be.revertedWith("EduChain: not validator");
    });

    it("Should revert replay attack - session already used", async function () {
      const sessionId = await payFee(student);
      const score = 85;
      const resultHash = ethers.keccak256(ethers.toUtf8Bytes("replay"));
      const signature = await signResult(validator, student.address, sessionId, score, resultHash);

      // First use - success
      await eduChain.connect(validator).submitResult(
        student.address, sessionId, score, resultHash, signature, "ipfs://test"
      );

      // Second use - should revert (student is certified now)
      await expect(
        eduChain.connect(validator).submitResult(
          student.address, sessionId, score, resultHash, signature, "ipfs://test"
        )
      ).to.be.revertedWith("EduChain: already certified");
    });

    it("Should revert invalid ECDSA signature", async function () {
      const sessionId = await payFee(student);
      const score = 85;
      const resultHash = ethers.keccak256(ethers.toUtf8Bytes("badsig"));

      // Sign with wrong signer (stranger instead of validator)
      const fakeSignature = await signResult(stranger, student.address, sessionId, score, resultHash);

      await expect(
        eduChain.connect(validator).submitResult(
          student.address, sessionId, score, resultHash, fakeSignature, "ipfs://test"
        )
      ).to.be.revertedWith("EduChain: invalid signature");
    });

  });

});